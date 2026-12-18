'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { LookupHero } from '../../components/layout/lookup-hero';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { VehiclePreview } from './vehicle-preview';
import { paidPlans } from './commercial-coverage';
import { GuestOrderForm } from './guest-orders';
import { TechnicalCheckout } from './technical-checkout';
import { commerceAnalyticsAllowed, trackCommerceEvent } from '../../lib/analytics/commerce';
import { money } from './vehicle-summary';
import type { ReportAttribution, ReportInterest } from './report-preview';
import { OwnerLookupForm } from './owner-lookup-form';

async function publicConfig(path: string, signal: AbortSignal) {
  return fetch(path, { cache: 'no-store', redirect: 'error', signal })
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
}

async function getPlanPrice(signal: AbortSignal,code: 'technical'|'full') {
  const guest = await publicConfig('/api/guest-orders', signal);
  if (guest?.commercialV2 !== true || guest.emailAuth !== true || !Array.isArray(guest.products)) return undefined;
  const technical = guest.products.find((plan: { code?: unknown; priceCents?: unknown } | null) => plan?.code === code);
  return typeof technical?.priceCents === 'number' && Number.isSafeInteger(technical.priceCents) && technical.priceCents > 0 ? technical.priceCents : undefined;
}

export function CommercialCatalog() {
  const [siteKey, setSiteKey] = useState<string | null>();
  const [legacy, setLegacy] = useState(false);
  const [technicalPrice, setTechnicalPrice] = useState<number>();
  const [fullPrice,setFullPrice]=useState<number>();
  const [identification, setIdentification] = useState<{ plate: string; receipt: string }>();
  const [selectedPlan,setSelectedPlan]=useState<'technical'|'full'>();
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [interest, setInterest] = useState<ReportAttribution>();
  const [recommendedPlan, setRecommendedPlan] = useState<ReportInterest['plan']>();
  function selectInterest(selection: ReportInterest) {
    setRecommendedPlan(selection.plan);
    setInterest(previous => commerceAnalyticsAllowed() ? { first: previous?.first ?? selection, last: selection } : undefined);
    const properties = { ...selection, cta_source: 'locked_field' };
    trackCommerceEvent('locked_field_clicked', properties);
    trackCommerceEvent('report_cta_clicked', properties);
  }
  const checkoutSection = useRef<HTMLDivElement>(null);
  const checkoutKeys = useRef(new Map<string, string>());

  useEffect(() => {
    if (selectedPlan) checkoutSection.current?.focus();
  }, [selectedPlan]);
  useEffect(() => {
    const request = new AbortController();
    void publicConfig('/api/capabilities', request.signal).then(async capabilities => {
      if (request.signal.aborted) return;
      setLegacy(capabilities?.commercialV2 === false);
      const preview = capabilities?.freePreview;
      setSiteKey(preview?.available === true && typeof preview.turnstileSiteKey === 'string' && preview.turnstileSiteKey
        ? preview.turnstileSiteKey : null);

      if (capabilities?.commercialV2 !== true || preview?.available !== true) return;
      const [technical,full]=await Promise.all([
        capabilities.technicalReport?.available===true?getPlanPrice(request.signal,'technical'):undefined,
        capabilities.fullReport?.available===true?getPlanPrice(request.signal,'full'):undefined,
      ]);
      if (!request.signal.aborted) {setTechnicalPrice(technical);setFullPrice(full);}
    });
    return () => request.abort();
  }, []);

  function openCheckout(plan:'technical'|'full') {
    trackCommerceEvent('report_cta_clicked', { plan, cta_source: 'plan_card' });
    trackCommerceEvent('plan_selected', { plan, cta_source: 'plan_card' });
    setSelectedPlan(plan);
  }

  async function refreshPrice() {
    const signal = AbortSignal.timeout(6000);
    const capabilities = await publicConfig('/api/capabilities', signal);
    if (!selectedPlan) return;
    const capability=selectedPlan==='full'?capabilities?.fullReport:capabilities?.technicalReport;
    const price=capabilities?.commercialV2===true && capability?.available===true?await getPlanPrice(signal,selectedPlan):undefined;
    if (selectedPlan==='full') setFullPrice(price); else setTechnicalPrice(price);
    if (price === undefined) setSelectedPlan(undefined);
  }

  function checkoutKey(email: string, price: number) {
    const fingerprint = JSON.stringify([identification?.receipt, selectedPlan, email, price]);
    const key = checkoutKeys.current.get(fingerprint) ?? crypto.randomUUID();
    checkoutKeys.current.set(fingerprint, key);
    return key;
  }

  function closeCheckout() {
    setSelectedPlan(undefined);
    document.getElementById(selectedPlan==='full'?'plano-completo':'plano-tecnico')?.focus();
  }

  if (legacy) return <LookupHero><GuestOrderForm inline fallback={<OwnerLookupForm publicLookup inline />} /></LookupHero>;

  return <div className="space-y-8">
    {siteKey ? <VehiclePreview siteKey={siteKey} locked={checkoutBusy} reportCatalog onInterest={selectInterest}
      onChange={() => { setIdentification(undefined); setSelectedPlan(undefined); setInterest(undefined); setRecommendedPlan(undefined); }}
      onResult={(plate, receipt) => setIdentification(receipt ? { plate, receipt } : undefined)} /> : <LookupHero pending={siteKey === undefined}><p role="status" className="grid min-h-36 content-center text-sm leading-relaxed text-slate-700 sm:min-h-32 lg:min-h-56">
      {siteKey === undefined ? 'Verificando disponibilidade…' : 'A identificação gratuita está temporariamente indisponível.'}
    </p></LookupHero>}
    <section aria-labelledby="planos" className="space-y-3">
      <h2 id="planos" className="font-display text-3xl font-bold tracking-tight">Compare os planos</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Card className="space-y-2 border-t-4 border-t-brand-600">
          <h3 className="text-lg font-bold">Consulta Gratuita</h3>
          <p className="text-sm text-slate-600">Descubra qual é o veículo pela placa. Confira marca, modelo e ano antes de escolher um relatório.</p>
          <p className="text-xl font-bold">R$ 0,00</p>
          <p className="text-xs text-slate-600">{siteKey ? "Disponível para identificação" : "Sujeita à disponibilidade da identificação"}</p>
        </Card>
        {paidPlans.map(plan => {
          const price = plan.code === 'technical' ? technicalPrice : fullPrice;
          const available = siteKey && price !== undefined;
          const recommended = recommendedPlan === plan.code;
          return <Card key={plan.code} className={'motion-card motion-plan flex flex-col items-start gap-2 border-t-4 border-t-brand-900 '+ (recommended ? 'ring-2 ring-brand-700' : '')}>
            {recommended && <p role="status" className="motion-enter rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-brand-900">Plano para a informação selecionada</p>}
            <h3 id={plan.headingId} tabIndex={-1} className="scroll-mt-6 text-lg font-bold">
              {plan.name}
            </h3>
            {available && <><p className="text-2xl font-bold">{money(price)}</p><p className="text-xs text-slate-600">Pagamento único via Mercado Pago</p></>}
            <p className="grow text-sm text-slate-600">{plan.description}{!available && plan.code !== 'full' && ' A composição ainda está em validação.'}</p>
            {!available && plan.code !== 'full' && <p className="text-sm font-semibold">Temporariamente indisponível</p>}
            {available && !identification && <p className="text-sm">Identifique uma placa para contratar.</p>}
            <Button type="button" disabled={!available || !identification || checkoutBusy || Boolean(selectedPlan)}
              variant={available ? 'primary' : 'secondary'} className="whitespace-normal text-left" onClick={()=>openCheckout(plan.code)}>
              {plan.code === 'full' && !available ? 'Em breve...' : plan.cta}
            </Button>
          </Card>;
        })}
      </div>
      <p className="text-sm text-slate-600">Os planos pagos estão sujeitos à disponibilidade, cobertura e confirmação de preço. <Link href="/exemplo-relatorio" className="font-semibold text-brand-700 underline">Veja um relatório de exemplo</Link>.</p>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3">
        <table className="w-full min-w-[520px] text-left text-sm">
          <caption className="mb-2 text-left font-semibold">Composição prevista por plano</caption>
          <thead><tr><th scope="col" className="py-2">Categoria</th><th scope="col">Gratuito</th><th scope="col">Raio-X</th><th scope="col">Histórico</th></tr></thead>
          <tbody>{[
            ['Placa, marca, modelo e ano','Disponível conforme a fonte','Previsto','Previsto'],
            ['Ficha técnica e FIPE','—','Previsto','Previsto'],
            ['Leilão, sinistro e roubo/furto','—','—','Previsto'],
            ['Recall e gravame','—','—','Previsto'],
          ].map(([category,free,technical,full])=><tr key={category} className="border-t border-slate-200"><th scope="row" className="py-3 font-medium">{category}</th><td>{free}</td><td>{technical}</td><td>{full}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
    {selectedPlan && identification && (selectedPlan==='full'?fullPrice:technicalPrice) !== undefined && (
      <div ref={checkoutSection} tabIndex={-1} className="scroll-mt-6">
        <TechnicalCheckout key={selectedPlan} product={selectedPlan} plate={identification.plate} receipt={identification.receipt} priceCents={(selectedPlan==='full'?fullPrice:technicalPrice)!}
          attribution={interest} checkoutKey={checkoutKey} onBusy={setCheckoutBusy} onClose={closeCheckout} onPriceChanged={refreshPrice} />
      </div>
    )}
  </div>;
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { VehiclePreview } from './vehicle-preview';
import { paidPlans } from './commercial-coverage';
import { GuestOrderForm } from './guest-orders';
import { TechnicalCheckout } from './technical-checkout';
import { trackCommerceEvent } from '../../lib/analytics/commerce';
import { money } from './vehicle-summary';
import { OwnerLookupForm } from './owner-lookup-form';

async function publicConfig(path: string, signal: AbortSignal) {
  return fetch(path, { cache: 'no-store', redirect: 'error', signal })
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
}

async function getTechnicalPrice(signal: AbortSignal) {
  const guest = await publicConfig('/api/guest-orders', signal);
  if (guest?.commercialV2 !== true || guest.emailAuth !== true || !Array.isArray(guest.products)) return undefined;
  const technical = guest.products.find((plan: { code?: unknown; priceCents?: unknown } | null) => plan?.code === 'technical');
  return typeof technical?.priceCents === 'number' && Number.isSafeInteger(technical.priceCents) && technical.priceCents > 0 ? technical.priceCents : undefined;
}

export function CommercialCatalog() {
  const [siteKey, setSiteKey] = useState<string | null>();
  const [legacy, setLegacy] = useState(false);
  const [technicalPrice, setTechnicalPrice] = useState<number>();
  const [identification, setIdentification] = useState<{ plate: string; receipt: string }>();
  const [showTechnicalCheckout, setShowTechnicalCheckout] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const checkoutSection = useRef<HTMLDivElement>(null);
  const checkoutKeys = useRef(new Map<string, string>());

  useEffect(() => {
    if (showTechnicalCheckout) checkoutSection.current?.focus();
  }, [showTechnicalCheckout]);
  useEffect(() => {
    const request = new AbortController();
    void publicConfig('/api/capabilities', request.signal).then(async capabilities => {
      if (request.signal.aborted) return;
      setLegacy(capabilities?.commercialV2 === false);
      const preview = capabilities?.freePreview;
      setSiteKey(preview?.available === true && typeof preview.turnstileSiteKey === 'string' && preview.turnstileSiteKey
        ? preview.turnstileSiteKey : null);

      if (capabilities?.commercialV2 !== true || capabilities.technicalReport?.available !== true ||
          preview?.available !== true) return;
      const price = await getTechnicalPrice(request.signal);
      if (!request.signal.aborted) setTechnicalPrice(price);
    });
    return () => request.abort();
  }, []);

  function openTechnicalCheckout() {
    trackCommerceEvent('report_cta_clicked', { plan: 'technical' });
    trackCommerceEvent('plan_selected', { plan: 'technical' });
    setShowTechnicalCheckout(true);
  }

  async function refreshTechnicalPrice() {
    const signal = AbortSignal.timeout(6000);
    const capabilities = await publicConfig('/api/capabilities', signal);
    const price = capabilities?.commercialV2 === true && capabilities.technicalReport?.available === true
      ? await getTechnicalPrice(signal) : undefined;
    setTechnicalPrice(price);
    if (price === undefined) setShowTechnicalCheckout(false);
  }

  function checkoutKey(email: string, price: number) {
    const fingerprint = JSON.stringify([identification?.receipt, email, price]);
    const key = checkoutKeys.current.get(fingerprint) ?? crypto.randomUUID();
    checkoutKeys.current.set(fingerprint, key);
    return key;
  }

  function closeTechnicalCheckout() {
    setShowTechnicalCheckout(false);
    document.getElementById('plano-tecnico')?.focus();
  }

  if (legacy) return <GuestOrderForm inline fallback={<OwnerLookupForm publicLookup inline />} />;

  return <div className="space-y-5">
    {siteKey ? <VehiclePreview siteKey={siteKey} locked={checkoutBusy} reportCatalog
      onChange={() => { setIdentification(undefined); setShowTechnicalCheckout(false); }}
      onResult={(plate, receipt) => setIdentification(receipt ? { plate, receipt } : undefined)} /> : <p role="status">
      {siteKey === undefined ? 'Verificando disponibilidade…' : 'A identificação gratuita está temporariamente indisponível.'}
    </p>}
    <section aria-labelledby="planos" className="space-y-3">
      <h2 id="planos" className="text-2xl font-bold">Planos de consulta</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Card className="space-y-2">
          <h3 className="text-lg font-bold">Consulta Gratuita · R$ 0,00</h3>
          <p className="text-sm text-slate-600">Descubra qual é o veículo pela placa. Confira marca, modelo e ano antes de escolher um relatório.</p>
        </Card>
        {paidPlans.map(plan => {
          const price = plan.code === 'technical' ? technicalPrice : undefined;
          const available = siteKey && price !== undefined;
          return <Card key={plan.code} className="flex flex-col items-start gap-2">
            <h3 id={plan.headingId} tabIndex={-1} className="scroll-mt-6 text-lg font-bold">
              {plan.name}{available ? ' · ' + money(price) : ''}
            </h3>
            <p className="grow text-sm text-slate-600">{plan.description}{!available && ' A composição ainda está em validação.'}</p>
            {!available && <p className="text-sm font-semibold">Temporariamente indisponível</p>}
            {available && !identification && <p className="text-sm">Identifique uma placa para contratar.</p>}
            <Button type="button" disabled={!available || !identification || checkoutBusy || showTechnicalCheckout}
              variant={available ? 'primary' : 'secondary'} className="whitespace-normal text-left" onClick={openTechnicalCheckout}>
              {plan.cta}
            </Button>
          </Card>;
        })}
      </div>
    </section>
    {showTechnicalCheckout && identification && technicalPrice !== undefined && (
      <div ref={checkoutSection} tabIndex={-1} className="scroll-mt-6">
        <TechnicalCheckout plate={identification.plate} receipt={identification.receipt} priceCents={technicalPrice}
          checkoutKey={checkoutKey} onBusy={setCheckoutBusy} onClose={closeTechnicalCheckout} onPriceChanged={refreshTechnicalPrice} />
      </div>
    )}
  </div>;
}

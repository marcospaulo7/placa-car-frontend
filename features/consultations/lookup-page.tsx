'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { SiteShell } from '../../components/layout/site-shell';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { PlateForm } from './plate-form';
import { money, VehicleSummary, type Vehicle } from './vehicle-summary';
import {
  checkoutDisabledMessage, checkoutUnavailableMessage, CommercialResponseError,
  lookupDisabledMessage, lookupUnavailableMessage, postCommercial,
} from './commercial-response';

const plans = {
  provenance: { name: 'Procedência', description: 'Indicadores de leilão, sinistro, roubo ou furto e restrições.' },
  complete: { name: 'Completo', description: 'Indicadores de procedência e detalhes adicionais de histórico, conforme disponibilidade.' },
};
type Product = { code: keyof typeof plans; priceCents: number; active: boolean };
type Consultation = { status: 'ready'; id: string; vehicle: Vehicle; market?: Vehicle['market'] } | { status: 'pending' };
type Checkout = { id: string; url: string };

type CatalogStatus = 'loading' | 'available' | 'unavailable' | 'disabled';

const catalogMessages: Record<CatalogStatus, string> = {
  loading: 'Consultando a disponibilidade dos relatórios.',
  available: '',
  unavailable: 'Os relatórios estão temporariamente indisponíveis.',
  disabled: checkoutDisabledMessage,
};

export function LookupPage({ lookupConfigured }: { lookupConfigured: boolean }) {
  const [plate, setPlate] = useState('');
  const [consultation, setConsultation] = useState<Extract<Consultation, { status: 'ready' }> | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogStatus, setCatalogStatus] = useState<CatalogStatus>('loading');
  const [plan, setPlan] = useState<Product | null>(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState<'lookup' | 'checkout' | null>(null);
  const [lookupMessage, setLookupMessage] = useState('');
  const [providerDisabled, setProviderDisabled] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const lookupKey = useRef('');
  const orderKeys = useRef(new Map<string, string>());
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const checkoutHeading = useRef<HTMLHeadingElement>(null);
  const plansHeading = useRef<HTMLHeadingElement>(null);
  const demoLink = useRef<HTMLAnchorElement>(null);

  const lookupEnabled = lookupConfigured && !providerDisabled;
  const consultationId = consultation?.id;
  const selectedProduct = plan?.code;

  useEffect(() => {
    if (consultationId) resultHeading.current?.focus();
  }, [consultationId]);

  useEffect(() => {
    if (selectedProduct) checkoutHeading.current?.focus();
  }, [selectedProduct]);

  useEffect(() => {
    if (providerDisabled) demoLink.current?.focus();
  }, [providerDisabled]);

  async function consult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lookupEnabled) return;
    setBusy('lookup');
    setLookupMessage('');
    try {
      lookupKey.current ||= crypto.randomUUID();
      const result = await postCommercial<Consultation>('lookup', { plate, key: lookupKey.current });
      if (result.status !== 'ready') {
        setLookupMessage('Consulta em processamento. Aguarde e tente novamente.');
        return;
      }
      setConsultation(result);
      setCatalogStatus('loading');
      try {
        const response = await fetch('/api/products', { cache: 'no-store' });
        if (!response.ok) throw Error();
        const catalog: { products: Product[] } = await response.json();
        const availableProducts = catalog.products.filter(({ code, active }) =>
          active === true && (code === 'complete' || code === 'provenance'),
        );
        setProducts(availableProducts);
        setPlan((previous) => availableProducts.find((product) => product.code === previous?.code) ?? null);
        setCatalogStatus(availableProducts.length ? 'available' : 'disabled');
      } catch {
        setProducts([]);
        setPlan(null);
        setCatalogStatus('unavailable');
      }
    } catch (error) {
      if (error instanceof CommercialResponseError && error.disabled) setProviderDisabled(true);
      else setLookupMessage(error instanceof CommercialResponseError ? error.message : lookupUnavailableMessage);
    } finally {
      setBusy(null);
    }
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!plan || !consultation) return;

    setBusy('checkout');
    setCheckoutError('');
    try {
      const normalizedEmail = email.trim();
      const input = { consultationId: consultation.id, product: plan.code, email: normalizedEmail };
      const fingerprint = JSON.stringify(input);
      const key = orderKeys.current.get(fingerprint) ?? crypto.randomUUID();
      orderKeys.current.set(fingerprint, key);
      const order = await postCommercial<Checkout>('checkout', { ...input, key });
      if (typeof order.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(order.id)
        || typeof order.url !== 'string' || !URL.canParse(order.url)) {
        throw Error(checkoutUnavailableMessage);
      }
      const url = new URL(order.url);
      if (url.protocol !== 'https:' || url.username || url.password || url.port
        || !['www.mercadopago.com.br', 'mercadopago.com.br'].includes(url.hostname)) {
        throw Error(checkoutUnavailableMessage);
      }
      sessionStorage.setItem('placa_order', order.id);
      window.location.assign(url.href);
    } catch (error) {
      if (error instanceof CommercialResponseError && error.disabled) {
        setCatalogStatus('disabled');
        setProducts([]);
        setPlan(null);
        plansHeading.current?.focus();
      } else {
        setCheckoutError(error instanceof CommercialResponseError ? error.message : checkoutUnavailableMessage);
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <SiteShell>
      <section className="relative overflow-hidden rounded-3xl bg-brand-900 px-6 py-10 text-white sm:px-12 sm:py-16 lg:px-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#087f8377,transparent_65%)]" />
        <div className="relative max-w-2xl space-y-6">
          <h1 className="max-w-xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">Conheça o veículo antes de comprar</h1>
          {lookupEnabled && (
            <>
              <p className="max-w-lg text-slate-200">
                Consulte a placa para ver a identificação do veículo, a referência FIPE e os preços de anúncios comparáveis quando disponíveis.
              </p>
              <PlateForm
                plate={plate} busy={busy !== null} lookingUp={busy === 'lookup'} onSubmit={consult}
                onPlateChange={(normalized) => {
                  if (normalized === plate) return;
                  setPlate(normalized);
                  lookupKey.current = '';
                  setConsultation(null);
                  setProducts([]);
                  setPlan(null);
                  setLookupMessage('');
                  setCheckoutError('');
                }}
              />
            </>
          )}
          <p role="status" className="max-w-lg text-sm text-slate-200 empty:sr-only">
            {!lookupEnabled
              ? lookupDisabledMessage + ' Explore uma consulta e um relatório de exemplo com dados fictícios.'
              : busy === 'lookup' ? 'Consultando as informações disponíveis para esta placa.' : lookupMessage}
          </p>
          <Link ref={demoLink} href="/demo" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-100 underline underline-offset-4 hover:text-white">
            Ver demonstração <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {consultation && <VehicleSummary headingRef={resultHeading} vehicle={{ ...consultation.vehicle, market: consultation.market }} />}

      {consultation && (
        <section aria-labelledby="plans-heading" className="space-y-4">
          <h2 id="plans-heading" ref={plansHeading} tabIndex={-1} className="scroll-mt-4 text-2xl font-bold tracking-tight">Relatórios de histórico</h2>
          <p role="status" className="text-sm text-slate-600 empty:sr-only">{catalogMessages[catalogStatus]}</p>
          {catalogStatus !== 'available' && catalogStatus !== 'loading' && (
            <Link href="/demo#relatorio" className="inline-flex text-sm font-semibold text-brand-700 underline">Ver um relatório de exemplo</Link>
          )}
          {catalogStatus === 'available' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {products.map((product) => (
                <Card key={product.code} className="flex flex-col items-start gap-3">
                  <h3 className="text-lg font-bold">{plans[product.code].name}</h3>
                  <p className="text-sm text-slate-600">{plans[product.code].description}</p>
                  <p className="mt-auto pt-2 text-xl font-bold tabular-nums">{money(product.priceCents)}</p>
                  <Button type="button" variant={plan?.code === product.code ? 'primary' : 'secondary'}
                    disabled={busy !== null} aria-pressed={plan?.code === product.code}
                    onClick={() => { setPlan(product); setCheckoutError(''); }}>
                    Selecionar {plans[product.code].name}
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {plan && (
        <Card aria-labelledby="checkout-heading" className="space-y-4">
          <h2 id="checkout-heading" ref={checkoutHeading} tabIndex={-1} className="scroll-mt-4 text-xl font-bold">{plans[plan.code].name} · {money(plan.priceCents)}</h2>
          <p className="text-sm text-slate-600">O link do relatório será enviado por e-mail após a confirmação do pagamento e a geração do relatório.</p>
          <form onSubmit={checkout} className="grid max-w-lg gap-2">
            <label htmlFor="checkout-email" className="text-sm font-semibold">E-mail para receber o relatório</label>
            <Input id="checkout-email" type="email" autoComplete="email" maxLength={254} required
              disabled={busy !== null} value={email} onChange={(event) => {
                setEmail(event.target.value);
                setCheckoutError('');
              }} />
            <Button type="submit" disabled={busy !== null} className="mt-2 justify-self-start">
              {busy === 'checkout' ? 'Abrindo pagamento…' : 'Continuar para pagamento'} <ArrowRight size={17} aria-hidden="true" />
            </Button>
          </form>
          <p role="alert" className="text-sm text-red-800 empty:sr-only">{checkoutError}</p>
        </Card>
      )}
    </SiteShell>
  );
}

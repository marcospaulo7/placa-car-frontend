'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { SiteShell } from '../components/layout/site-shell';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { PlateForm } from '../features/consultations/plate-form';
import { money, VehicleSummary, type Vehicle } from '../features/consultations/vehicle-summary';

const plans = {
  provenance: { name: 'Procedência', description: 'Indicadores de leilão, sinistro, roubo ou furto e restrições.' },
  complete: { name: 'Completo', description: 'Indicadores de procedência e detalhes adicionais de histórico, conforme disponibilidade.' },
};
type Product = { code: keyof typeof plans; priceCents: number; active: boolean };
type Consultation = { status: 'ready'; id: string; vehicle: Vehicle; market?: Vehicle['market'] } | { status: 'pending' };
type Checkout = { id: string; url: string };

async function post<T>(path: string, body: unknown, failure: string): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  }).catch(() => { throw Error(failure); });
  if (response.status === 429) throw Error('Aguarde antes de tentar novamente.');
  if (response.status === 404 && path === '/api/consultations') {
    throw Error('Veículo não encontrado na fonte consultada.');
  }
  if (!response.ok) throw Error(failure);
  return response.json().catch(() => { throw Error(failure); });
}

export default function Home() {
  const [plate, setPlate] = useState('');
  const [consultation, setConsultation] = useState<Extract<Consultation, { status: 'ready' }> | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [plan, setPlan] = useState<Product | null>(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState<'lookup' | 'checkout' | null>(null);
  const [lookupMessage, setLookupMessage] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const lookupKey = useRef('');
  const orderKeys = useRef(new Map<string, string>());
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const checkoutHeading = useRef<HTMLHeadingElement>(null);

  const consultationId = consultation?.id;
  const selectedProduct = plan?.code;

  useEffect(() => {
    if (consultationId) resultHeading.current?.focus();
  }, [consultationId]);

  useEffect(() => {
    if (selectedProduct) checkoutHeading.current?.focus();
  }, [selectedProduct]);

  async function consult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy('lookup');
    setLookupMessage('');
    try {
      lookupKey.current ||= crypto.randomUUID();
      const result = await post<Consultation>(
        '/api/consultations', { plate, key: lookupKey.current }, 'Consulta temporariamente indisponível.',
      );
      if (result.status !== 'ready') {
        setLookupMessage('Consulta em processamento. Aguarde e tente novamente.');
        return;
      }
      setConsultation(result);
      try {
        const response = await fetch('/api/products', { cache: 'no-store' });
        if (!response.ok) throw Error();
        const catalog: { products: Product[] } = await response.json();
        const availableProducts = catalog.products.filter(({ code }) => code === 'complete' || code === 'provenance');
        setProducts(availableProducts);
        setPlan((previous) => availableProducts.find((product) => product.code === previous?.code && product.active) ?? null);
      } catch {
        setProducts([]);
        setPlan(null);
      }
    } catch (error) {
      setLookupMessage(error instanceof Error ? error.message : 'Consulta temporariamente indisponível.');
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
      const order = await post<Checkout>('/api/orders', { ...input, key }, 'Checkout indisponível.');
      if (typeof order.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(order.id)
        || typeof order.url !== 'string' || !URL.canParse(order.url)) {
        throw Error('Checkout indisponível.');
      }
      const url = new URL(order.url);
      if (url.protocol !== 'https:' || url.username || url.password || url.port
        || !['www.mercadopago.com.br', 'mercadopago.com.br'].includes(url.hostname)) {
        throw Error('Checkout indisponível.');
      }
      sessionStorage.setItem('placa_order', order.id);
      window.location.assign(url.href);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : 'Checkout indisponível.');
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
          <Link href="/demo" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-100 underline underline-offset-4 hover:text-white">
            Ver demonstração <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p role="status" className="text-sm text-slate-200 empty:sr-only">
            {busy === 'lookup' ? 'Consultando as informações disponíveis para esta placa.' : lookupMessage}
          </p>
        </div>
      </section>

      {consultation && <VehicleSummary headingRef={resultHeading} vehicle={{ ...consultation.vehicle, market: consultation.market }} />}

      {consultation && (
        <section aria-labelledby="plans-heading" className="space-y-4">
          <h2 id="plans-heading" className="text-2xl font-bold tracking-tight">Relatórios de histórico</h2>
          {products.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {products.map((product) => (
                <Card key={product.code} className="flex flex-col items-start gap-3">
                  <h3 className="text-lg font-bold">{plans[product.code].name}</h3>
                  <p className="text-sm text-slate-600">{plans[product.code].description}</p>
                  <p className="mt-auto pt-2 text-xl font-bold tabular-nums">{money(product.priceCents)}</p>
                  <Button type="button" variant={plan?.code === product.code ? 'primary' : 'secondary'}
                    disabled={!product.active || busy !== null} aria-pressed={plan?.code === product.code}
                    onClick={() => { setPlan(product); setCheckoutError(''); }}>
                    {product.active ? 'Selecionar ' + plans[product.code].name : 'Indisponível'}
                  </Button>
                </Card>
              ))}
            </div>
          ) : <p className="text-sm text-slate-600">Os relatórios estão indisponíveis no momento.</p>}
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

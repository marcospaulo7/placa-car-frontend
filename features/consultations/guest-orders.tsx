'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { PlateInput, VehiclePlate } from '../../components/ui/vehicle-plate';
import { Input } from '../../components/ui/input';
import { currentEmail, EmailAccess } from '../access/email-access';
import { VehiclePreview } from './vehicle-preview';
import { coveredFeatures, type Coverage } from './commercial-coverage';
import { money } from './vehicle-summary';
import { ReportDocument, type ReportData } from '../reports/report-document';

const names = { basic: 'Consulta básica', provenance: 'Procedência', complete: 'Completo' };
type Product = keyof typeof names;
type Offer = { kind: 'new' | 'upgrade'; orderId: string };
type Plan = { code: Product; priceCents: number; coverage?: Coverage[] };
type Order = {
  id: string; plate: string; product: Product; status: string; createdAt: string; priceCents: number;
  report?: ReportData; commercialV1?: boolean; generation?: string; canBuyAgain?: boolean; canUpgrade?: boolean; checkoutLink?: string;
};
type Checkout = { id: string; code?: string; url: string; priceCents: number };
type ConfirmedOrder = Checkout & { plate: string; product: Product };

class EmailRequired extends Error {}

async function post<T>(body: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch('/api/guest-orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store', redirect: 'error', signal,
  });
  if (!response.ok) {
    if (response.status === 404) throw Error('Consulta não encontrada ou expirada.');
    if (response.status === 429) throw Error('Muitas tentativas. Aguarde um minuto.');
    const reason = await response.json().catch(() => null);
    if (response.status === 401 && reason?.code === 'EMAIL_AUTH_REQUIRED') throw new EmailRequired('Confirme seu e-mail para continuar.');
    if (reason?.code === 'PREVIEW_REQUIRED') throw Error('Faça uma nova identificação gratuita desta placa para continuar.');
    if (reason?.code === 'GUEST_CAPACITY_UNAVAILABLE') {
      throw Error('O limite de consultas foi atingido. Tente mais tarde. Nenhum pagamento foi iniciado.');
    }
    throw Error('Não foi possível continuar. Confira os dados e tente novamente.');
  }
  return response.json();
}

function productName(product: Product, commercialV1?: boolean) {
  return commercialV1 && product === 'provenance' ? 'Completo' : names[product];
}

function statusLabel(order: Order) {
  if (order.status === 'refunded') return 'Estornado';
  if (order.generation === 'review') return 'Relatório em revisão';
  if (order.status === 'failed') return 'Falha ao gerar o relatório';
  if (order.status === 'ready') return 'Disponível';
  if (order.status === 'pending') return 'Aguardando pagamento';
  return 'Em processamento';
}

export function GuestOrderForm({ fallback, offer, fixedPlate, paidCents, inline = false }: {
  fallback?: React.ReactNode; offer?: Offer; fixedPlate?: string; paidCents?: number;
  inline?: boolean;
}) {
  const [paidMode, setPaidMode] = useState(false);
  const [commercialV1, setCommercialV1] = useState(false);
  const [completeCatalogPrice, setCompleteCatalogPrice] = useState<number>();
  const [emailAccess, setEmailAccess] = useState(false);
  const [emailAuth, setEmailAuth] = useState(false);
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [showAccess, setShowAccess] = useState(false);
  const [previewSiteKey, setPreviewSiteKey] = useState<string | null | undefined>(offer ? null : undefined);
  const [plateInput, setPlateInput] = useState(fixedPlate ?? '');
  const [preview, setPreview] = useState<{ plate: string; receipt?: string } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Product>();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [checkout, setCheckout] = useState<ConfirmedOrder | null>(null);
  const attempt = useRef({ fingerprint: '', key: '' });
  const inFlight = useRef(false);
  useEffect(() => {
    const abort = new AbortController();
    fetch('/api/guest-orders', { cache: 'no-store', signal: abort.signal })
      .then(async response => {
        if (!response.ok) throw Error();
        const data = await response.json();
        const { products, paidMode } = data;
        setPaidMode(Boolean(paidMode));
        setCommercialV1(data.commercialV1 === true);
        setEmailAccess(data.emailAccess === true);
        setEmailAuth(data.emailAuth === true);
        const visible = products.filter((p: Plan) =>
          Object.hasOwn(names, p.code) && (data.commercialV1 !== true || p.code === 'provenance'));
        setPlans(offer?.kind === 'upgrade' ? visible.filter((p: Plan) => p.code === 'provenance') : visible);
      })
      .catch(() => { if (!abort.signal.aborted) { setPlans([]); setMessage('Catálogo temporariamente indisponível.'); } });
    return () => abort.abort();
  }, [offer?.kind]);

  useEffect(() => {
    if (!commercialV1 || offer || plans?.length) return;
    const controller = new AbortController();
    fetch('/api/products', { cache: 'no-store', redirect: 'error', signal: controller.signal })
      .then(async response => {
        if (!response.ok) return;
        const data = await response.json();
        const price = data.products?.find((plan: Plan) => plan.code === 'provenance')?.priceCents;
        if (!controller.signal.aborted && data.commercialV1 === true && Number.isSafeInteger(price) && price > 0) {
          setCompleteCatalogPrice(price);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [commercialV1, offer, plans?.length]);

  useEffect(() => {
    if (offer) return;
    const controller = new AbortController();
    fetch('/api/vehicle-preview', { cache: 'no-store', redirect: 'error', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!controller.signal.aborted) setPreviewSiteKey(data.enabled === true && data.turnstileRequired === true &&
          typeof data.turnstileSiteKey === 'string' && data.turnstileSiteKey.length > 0 ? data.turnstileSiteKey : null);
      })
      .catch(() => { if (!controller.signal.aborted) setPreviewSiteKey(null); });
    return () => controller.abort();
  }, [offer]);

  useEffect(() => {
    if (!emailAccess || !emailAuth) return;
    const controller = new AbortController();
    currentEmail(controller.signal).then(value => {
      if (!controller.signal.aborted) setEmail(value);
    }).catch(() => {
      if (!controller.signal.aborted) setEmail(previous => previous === undefined ? null : previous);
    });
    return () => controller.abort();
  }, [emailAccess, emailAuth]);

  const changeCheckoutEmail = useCallback((value: string | null) => {
    setEmail(value);
    if (value) setMessage('');
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const plate = String(fields.get('plate') ?? '').toUpperCase().replace(/[\s-]/g, '');
    const product = String(fields.get('product') ?? '');
    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate)) {
      setMessage('Confira o formato da placa. Exemplo ABC1D23.');
      return;
    }
    if (inFlight.current) return;
    if (commercialV1 && !offer && (preview?.plate !== plate || !preview.receipt)) {
      setMessage('Faça uma identificação gratuita desta placa para continuar.');
      return;
    }
    if ((commercialV1 || emailAccess) && !email) {
      setShowAccess(true);
      setMessage(emailAuth ? 'Confirme seu e-mail para continuar.' : 'O acesso por e-mail está temporariamente indisponível.');
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setMessage('');
    const fingerprint = JSON.stringify([plate, product, offer, email]);
    if (attempt.current.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, key: crypto.randomUUID() };
    }
    try {
      const previewReceipt = preview?.plate === plate ? preview.receipt : undefined;
      const order = await post<Checkout>({ action: 'checkout', plate, product, offer, previewReceipt, key: attempt.current.key });
      setCheckout({ ...order, plate, product: product as Product });
    } catch (error) {
      if (error instanceof EmailRequired) {
        setEmail(null);
        setShowAccess(true);
      }
      setMessage(error instanceof Error ? error.message : 'Não foi possível preparar o pedido.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  if (checkout) {
    const path = '/minhas-consultas?pedido=' + checkout.id;
    return <Card className="space-y-4 text-brand-900">
      <div className="space-y-3">
        <h2 className="text-2xl font-extrabold tracking-tight">Confirme seu pedido</h2>
        <VehiclePlate plate={checkout.plate} />
        <dl className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-canvas p-3">
          <div><dt className="text-sm text-slate-600">Consulta</dt><dd className="font-semibold">{productName(checkout.product, commercialV1)}</dd></div>
          <div><dt className="text-sm text-slate-600">Valor final</dt><dd className="text-xl font-bold">{money(checkout.priceCents)}</dd></div>
        </dl>
      </div>
      {checkout.code ? (
        <>
          <label htmlFor="checkout-recovery" className="block font-bold">Salve o código antes de pagar</label>
          <p>O código abre esta consulta por até 30 dias após a criação do pedido. Guarde-o para usar em outro navegador.</p>
          <Input id="checkout-recovery" className="font-mono" value={checkout.code} readOnly onFocus={event => event.currentTarget.select()} />
        </>
      ) : <p>Acompanhe este pedido em Minhas consultas usando o e-mail confirmado.</p>}
      <div className="flex flex-wrap gap-2">
        {checkout.code && <Button variant="secondary" onClick={async () => {
          try { await navigator.clipboard.writeText(checkout.code!); setMessage('Código copiado.'); }
          catch { setMessage('Selecione o código e copie manualmente.'); }
        }}>Copiar código</Button>}
        <Button variant="secondary" onClick={async () => {
          try { await navigator.clipboard.writeText(new URL(path, window.location.origin).href); setMessage('Link de acompanhamento copiado.'); }
          catch { setMessage('Abra o acompanhamento e copie o endereço do navegador.'); }
        }}>Copiar link</Button>
        <Button asChild variant="secondary"><Link href={path}>Acompanhar pedido</Link></Button>
        <Button asChild><a href={checkout.url}>Pagar no Mercado Pago</a></Button>
      </div>
      <Button variant="ghost" onClick={() => { setCheckout(null); setMessage(''); }}>Voltar à escolha da placa</Button>
      <p role="status" className="empty:sr-only">{message}</p>
    </Card>;
  }
  if (plans === null || previewSiteKey === undefined) return <p role="status">Carregando opções…</p>;
  const previewFirst = Boolean(previewSiteKey && !offer);
  const plansId = 'escolher-consulta';
  const visiblePlans = commercialV1 && !offer && !previewFirst ? []
    : previewFirst ? plans.filter(plan => plan.code !== 'basic') : plans;
  const completeOffer = commercialV1 ? visiblePlans.find(plan => plan.code === 'provenance') : undefined;
  const identification = previewFirst && (
    <VehiclePreview siteKey={previewSiteKey!} locked={busy} plansId={visiblePlans.length ? plansId : undefined}
      coverage={completeOffer?.coverage}
      onChange={() => { setPreview(null); setMessage(''); }}
      onResult={(plate, receipt) => { setPlateInput(plate); setPreview({ plate, receipt }); }} />
  );
  const completePrice = completeOffer?.priceCents ?? plans.find(plan => plan.code === 'provenance')?.priceCents ?? completeCatalogPrice;
  const planOverview = commercialV1 && !offer && (!preview || !completeOffer) && (
    <section aria-label="Opções de consulta" className="grid gap-3 sm:grid-cols-2">
      <Card className="space-y-2">
        <h2 className="text-lg font-bold">Gratuito · {money(0)}</h2>
        <p className="text-sm text-slate-600">Identificação pela placa, com marca, modelo e ano quando disponíveis.</p>
        {!previewFirst && <p className="text-sm font-semibold">Temporariamente indisponível</p>}
      </Card>
      {(previewFirst || !completeOffer) && <Card className="space-y-2">
        <h2 className="text-lg font-bold">Completo{typeof completePrice === 'number' ? ' · ' + money(completePrice) : ''}</h2>
        <p className="text-sm text-slate-600">Relatório por placa com acesso pelo e-mail confirmado.</p>
        {!completeOffer && <p className="text-sm font-semibold">Temporariamente indisponível</p>}
      </Card>}
    </section>
  );
  if (!visiblePlans.length) {
    if (commercialV1) return <div className="space-y-5">
      {identification}
      {planOverview}
      {offer && <p>Compra temporariamente indisponível.</p>}
    </div>;
    if (identification) return identification;
    if (message) return <p role="alert">{message}</p>;
    return (!paidMode ? fallback : null) || <p>Compra temporariamente indisponível.</p>;
  }

  const selected = visiblePlans.find(plan => plan.code === selectedPlan) ?? visiblePlans[0];
  function priceFor(plan: Plan) {
    return offer?.kind === 'new' ? Math.round(plan.priceCents * 88 / 100) : plan.priceCents - (paidCents ?? 0);
  }
  return <div className="space-y-5">
    {identification}
    {planOverview}
    {(!previewFirst || (preview && (!commercialV1 || preview.receipt))) && <Card className={inline && !previewFirst ? "border-0 bg-transparent p-0 shadow-none" : "text-brand-900"}>
    {completeOffer ? (
      <div className="mb-4 space-y-3">
        <h2 id={plansId} tabIndex={-1} className="scroll-mt-4 text-xl font-bold">Relatório Completo · {money(priceFor(completeOffer))}</h2>
        {preview && <p className="text-sm text-slate-600">Placa {preview.plate}</p>}
        {coveredFeatures(completeOffer.coverage).length > 0 && <ul className="flex flex-wrap gap-2">
          {coveredFeatures(completeOffer.coverage).map(feature => <li key={feature.key} className="rounded-md bg-canvas px-2 py-1 text-sm">{feature.name}</li>)}
        </ul>}
      </div>
    ) : previewFirst && <h2 id={plansId} tabIndex={-1} className="mb-4 scroll-mt-4 text-xl font-bold">Escolha a consulta para {preview?.plate}</h2>}
    <form className={inline && !previewFirst ? "grid gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,auto)]" : "grid gap-3"} onSubmit={create}>
      <div className="grid gap-1.5">
        <label htmlFor={fixedPlate ? 'upgrade-plate' : 'guest-plate'} className={inline ? "sr-only" : "font-semibold"}>Placa</label>
        <PlateInput wide={inline} id={fixedPlate ? 'upgrade-plate' : 'guest-plate'} name="plate"
          value={plateInput} onChange={event => setPlateInput(event.target.value)} readOnly={Boolean(fixedPlate || previewFirst)}
          required maxLength={12} placeholder="ABC1D23" autoComplete="off" autoCapitalize="characters" />
      </div>
      <div className={inline && !previewFirst ? (visiblePlans.length === 1 ? "contents" : "sm:order-3 sm:col-span-full") : "grid gap-2"}>
        {(completeOffer || (visiblePlans.length === 1 && inline && !previewFirst)) ? <input type="hidden" name="product" value={selected.code} /> : <>
          <label htmlFor={fixedPlate ? 'upgrade-plan' : 'guest-plan'} className="block text-sm font-semibold">Tipo de consulta</label>
          <select id={fixedPlate ? 'upgrade-plan' : 'guest-plan'} name="product" value={selected.code}
            onChange={event => setSelectedPlan(event.target.value as Product)} className="rounded-lg border border-slate-300 bg-white p-3">
            {visiblePlans.map(plan => <option key={plan.code} value={plan.code}>{productName(plan.code, commercialV1)} · {money(priceFor(plan))}</option>)}
          </select>
        </>}
      </div>
      <Button type="submit" className={inline ? "min-h-12 text-base" : undefined} disabled={busy}>
        {busy ? 'Preparando pedido…' : completeOffer ? 'Desbloquear relatório' : previewFirst || emailAccess ? 'Continuar para pedido' : inline ? 'Consultar por ' + money(priceFor(selected)) : 'Criar pedido'}
      </Button>
      <p role="alert" className="text-sm text-red-800 empty:sr-only sm:order-4 sm:col-span-full">{message}</p>
    </form>
    {emailAuth && (emailAccess || commercialV1) && (showAccess || email) && (
      <div className="mt-4">
        <EmailAccess email={email} onChange={changeCheckoutEmail} />
      </div>
    )}
  </Card>}
  </div>;
}

export function GuestHistory({ initialOrder }: { initialOrder?: string }) {
  const [orders, setOrders] = useState<Order[]>();
  const [historyError, setHistoryError] = useState(false);
  const [emailAuth, setEmailAuth] = useState<boolean | null>(null);
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [selected, setSelected] = useState<Order | null>(null);
  const [purchase, setPurchase] = useState<'new' | 'upgrade'>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const recoveryCode = useRef<string | null>(null);
  const selection = useRef(0);
  const historyRequest = useRef<AbortController | null>(null);

  const changeEmail = useCallback((value: string | null) => {
    selection.current++;
    historyRequest.current?.abort();
    recoveryCode.current = null;
    setEmail(value);
    setOrders(undefined);
    setHistoryError(false);
    setSelected(null);
    setPurchase(undefined);
    setBusy(false);
    setMessage('');
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/guest-orders', { cache: 'no-store', redirect: 'error', signal: controller.signal })
      .then(async response => {
        setEmailAuth(response.ok && (await response.json()).emailAuth === true);
      })
      .catch(() => { if (!controller.signal.aborted) setEmailAuth(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (emailAuth === null || (emailAuth && email === undefined)) return;
    const controller = new AbortController();
    historyRequest.current = controller;
    const current = selection.current;
    async function load() {
      let listed = false;
      try {
        const list = await post<{ orders: Order[] }>({ action: 'history' }, controller.signal);
        if (controller.signal.aborted) return;
        setOrders(list.orders);
        listed = true;
        if (initialOrder && selection.current === current) {
          const result = await post<Order>({ action: 'view', orderId: initialOrder }, controller.signal);
          if (!controller.signal.aborted && selection.current === current) setSelected(result);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        if (!listed) setHistoryError(true);
        if (selection.current === current) setMessage(error instanceof Error ? error.message : 'Não foi possível carregar as consultas.');
      }
    }
    void load();
    return () => controller.abort();
  }, [initialOrder, email, emailAuth]);

  async function open(input: { orderId: string } | { code: string }) {
    if (busy) return;
    const current = ++selection.current;
    setBusy(true);
    recoveryCode.current = 'code' in input ? input.code : null;
    setSelected(null);
    setPurchase(undefined);
    setMessage('');
    try {
      const result = await post<Order>({ action: 'code' in input ? 'recover' : 'view', ...input });
      if (selection.current === current) setSelected(result);
    } catch (error) {
      if (selection.current === current) setMessage(error instanceof Error ? error.message : 'Não foi possível abrir a consulta.');
    } finally {
      if (selection.current === current) setBusy(false);
    }
  }

  return <>
    {emailAuth && <EmailAccess email={email} onChange={changeEmail} />}
    <Card className="space-y-3">
      <h2 className="text-xl font-bold">{email ? 'Suas consultas' : 'Neste navegador'}</h2>
      {historyError ? <p role="alert">Não foi possível carregar o histórico.</p>
        : !orders ? <p role="status">Carregando histórico…</p> : orders.length ? <ul className="divide-y divide-slate-200">
        {orders.map(order => <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <div className="space-y-1">
            <p className="font-mono font-bold tracking-wider">{order.plate}</p>
            <p className="text-sm text-slate-600">{productName(order.product, order.commercialV1)}</p>
          </div>
          <span className={'rounded-full px-3 py-1 text-xs font-semibold ' + (
            order.status === 'ready' ? 'bg-teal-100 text-teal-950'
              : order.generation === 'review' || order.status === 'failed' ? 'bg-amber-100 text-amber-950'
              : 'bg-slate-100 text-slate-700'
          )}>{statusLabel(order)}</span>
          <Button disabled={busy} variant="secondary" onClick={() => void open({ orderId: order.id })}>{order.status === 'ready' ? 'Abrir resultado' : 'Acompanhar'}</Button>
        </li>)}
      </ul> : <p>{email ? 'Nenhuma consulta disponível para este acesso.' : 'Nenhuma consulta disponível neste navegador.'}</p>}
      {!email && Boolean(orders?.length) && <Button variant="secondary" disabled={busy} onClick={async () => {
        ++selection.current;
        try {
          await post({ action: 'forget' });
          setSelected(null); setOrders([]); setPurchase(undefined); setMessage('Acesso removido deste navegador.');
          window.history.replaceState(null, '', '/minhas-consultas');
        } catch (error) { setMessage((error as Error).message); }
      }}>Remover acesso deste navegador</Button>}
    </Card>
    <details className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <summary className="cursor-pointer text-sm font-semibold text-brand-700">Acessar pedido antigo</summary>
      <form method="post" className="mt-4 grid gap-3" onSubmit={event => {
        event.preventDefault();
        const code = (event.currentTarget.querySelector<HTMLInputElement>('#guest-code')?.value ?? '').trim();
        void open({ code });
      }}>
        <label className="font-semibold" htmlFor="guest-code">Código do pedido antigo</label>
        <Input id="guest-code" required autoComplete="off" maxLength={43} />
        <Button type="submit" variant="secondary" disabled={busy}>Abrir consulta</Button>
      </form>
    </details>
    <p role="status" className="empty:sr-only">{message || (busy ? 'Carregando consulta…' : '')}</p>
    {selected && <Card className="space-y-4">
      <h2 className="text-xl font-bold">{productName(selected.product, selected.commercialV1)} · {selected.plate}</h2>
      <p>{statusLabel(selected)}</p>
      {selected.checkoutLink && <Button asChild><a href={selected.checkoutLink}>Voltar ao pagamento</a></Button>}
      {selected.report
        ? <ReportDocument title="Resultado" report={selected.report} commercialV1={selected.commercialV1} details evidence={selected.product !== 'basic'}>
            {!selected.report.vehicleIdentity && !selected.report.vehicleDetails && <p>Placa consultada {selected.plate}</p>}
          </ReportDocument>
        : !['failed', 'refunded'].includes(selected.status) && <Button disabled={busy} variant="secondary" onClick={() => void open(recoveryCode.current
            ? { code: recoveryCode.current } : { orderId: selected.id })}>Atualizar status</Button>}
      {selected.canBuyAgain && <div className="flex flex-wrap gap-2">
        <Button onClick={() => setPurchase('new')}>Consultar outra placa com 12% de desconto</Button>
        {(selected.canUpgrade ?? selected.product === 'basic') && <Button variant="secondary" onClick={() => setPurchase('upgrade')}>Ver upgrade com abatimento</Button>}
      </div>}
      {purchase && <GuestOrderForm key={selected.id + purchase} offer={{ kind: purchase, orderId: selected.id }}
        fixedPlate={purchase === 'upgrade' ? selected.plate : undefined}
        paidCents={purchase === 'upgrade' ? selected.priceCents : undefined} />}
    </Card>}
  </>;
}

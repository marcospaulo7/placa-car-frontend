'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { PlateInput, VehiclePlate } from '../../components/ui/vehicle-plate';
import { Input } from '../../components/ui/input';
import { money } from './vehicle-summary';
import { exampleVehicle } from './example-vehicle';
import { ReportDocument, type ReportData } from '../reports/report-document';

const names = { basic: 'Consulta básica', provenance: 'Procedência', complete: 'Completo' };
type Product = keyof typeof names;
type Offer = { kind: 'new' | 'upgrade'; orderId: string };
type Plan = { code: Product; priceCents: number };
type Order = {
  id: string; plate: string; product: Product; status: string; createdAt: string; priceCents: number;
  report?: ReportData; generation?: string; canBuyAgain?: boolean; checkoutLink?: string;
};
const demoCode = 'DEMONSTRACAO-SEM-PAGAMENTO';
const demoOrder: Order = {
  id: 'demo', plate: exampleVehicle.plate, product: 'basic', status: 'ready',
  createdAt: '2026-12-10', priceCents: 190,
  report: { vehicleIdentity: exampleVehicle },
};
type Checkout = { id: string; code: string; url: string; priceCents: number };
type ConfirmedOrder = Checkout & { plate: string; product: Product };

async function post<T>(body: object): Promise<T> {
  const response = await fetch('/api/guest-orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store',
  });
  if (!response.ok) {
    if (response.status === 404) throw Error('Consulta não encontrada ou expirada.');
    if (response.status === 429) throw Error('Muitas tentativas. Aguarde um minuto.');
    const reason = await response.json().catch(() => null);
    if (reason?.code === 'GUEST_CAPACITY_UNAVAILABLE') {
      throw Error('O limite de consultas foi atingido. Tente mais tarde. Nenhum pagamento foi iniciado.');
    }
    throw Error('Não foi possível continuar. Confira os dados e tente novamente.');
  }
  return response.json();
}

function statusLabel(order: Order) {
  if (order.generation === 'review' || order.status === 'failed') return 'Em revisão';
  if (order.status === 'refunded') return 'Estornado';
  if (order.status === 'ready') return 'Disponível';
  if (order.status === 'pending') return 'Aguardando pagamento';
  return 'Em processamento';
}

export function GuestOrderForm({ fallback, offer, fixedPlate, paidCents, demo = false, onDemoOrder, inline = false }: {
  fallback?: React.ReactNode; offer?: Offer; fixedPlate?: string; paidCents?: number;
  demo?: boolean; onDemoOrder?: (order: Order) => void; inline?: boolean;
}) {
  const [paidMode, setPaidMode] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Product>();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const demoSelection = useRef<Order | null>(null);
  const [checkout, setCheckout] = useState<ConfirmedOrder | null>(null);
  const attempt = useRef({ fingerprint: '', key: '' });
  useEffect(() => {
    const abort = new AbortController();
    fetch(demo ? '/api/products' : '/api/guest-orders', { cache: 'no-store', signal: abort.signal })
      .then(async response => {
        if (!response.ok) throw Error();
        const { products, paidMode } = await response.json();
        setPaidMode(Boolean(paidMode));
        const visible = products.filter((p: Plan) => Object.hasOwn(names, p.code));
        setPlans(offer?.kind === 'upgrade' ? visible.filter((p: Plan) => p.code === 'provenance') : visible);
      })
      .catch(() => { if (!abort.signal.aborted) { setPlans([]); setMessage('Catálogo temporariamente indisponível.'); } });
    return () => abort.abort();
  }, [offer?.kind, demo]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const plate = String(fields.get('plate') ?? '').toUpperCase().replace(/[\s-]/g, '');
    const product = String(fields.get('product') ?? '');
    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate)) {
      setMessage('Confira o formato da placa. Exemplo ABC1D23.');
      return;
    }
    if (demo) {
      const plan = plans?.find(item => item.code === product);
      if (!plan) return;
      const priceCents = offer?.kind === 'new' ? Math.round(plan.priceCents * 88 / 100) : plan.priceCents - (paidCents ?? 0);
      demoSelection.current = { ...demoOrder, product: plan.code, priceCents };
      setCheckout({ id: 'demo', code: demoCode, priceCents, url: '', plate, product: plan.code });
      return;
    }
    if (busy) return;
    setBusy(true);
    setMessage('');
    const fingerprint = JSON.stringify([plate, product, offer]);
    if (attempt.current.fingerprint !== fingerprint) {
      attempt.current = { fingerprint, key: crypto.randomUUID() };
    }
    try {
      const order = await post<Checkout>({ action: 'checkout', plate, product, offer, key: attempt.current.key });
      setCheckout({ ...order, plate, product: product as Product });
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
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
          <div><dt className="text-sm text-slate-600">Consulta</dt><dd className="font-semibold">{names[checkout.product]}</dd></div>
          <div><dt className="text-sm text-slate-600">Valor final</dt><dd className="text-xl font-bold">{money(checkout.priceCents)}</dd></div>
        </dl>
      </div>
      <label htmlFor="checkout-recovery" className="block font-bold">Salve o código antes de pagar</label>
      <p>O código abre esta consulta por até 30 dias após a criação do pedido. Guarde-o para usar em outro navegador.</p>
      <Input id="checkout-recovery" className="font-mono" value={checkout.code} readOnly onFocus={event => event.currentTarget.select()} />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={async () => {
          try { await navigator.clipboard.writeText(checkout.code); setMessage('Código copiado.'); }
          catch { setMessage('Selecione o código e copie manualmente.'); }
        }}>Copiar código</Button>
        {demo ? <Button onClick={() => {
          if (demoSelection.current) onDemoOrder?.(demoSelection.current);
        }}>Simular pagamento de {money(checkout.priceCents)}</Button> : <>
          <Button variant="secondary" onClick={async () => {
            try { await navigator.clipboard.writeText(new URL(path, window.location.origin).href); setMessage('Link de acompanhamento copiado.'); }
            catch { setMessage('Abra o acompanhamento e copie o endereço do navegador.'); }
          }}>Copiar link</Button>
          <Button asChild variant="secondary"><Link href={path}>Acompanhar pedido</Link></Button>
          <Button asChild><a href={checkout.url}>Pagar no Mercado Pago</a></Button>
        </>}
      </div>
      <Button variant="ghost" onClick={() => { setCheckout(null); setMessage(''); }}>Voltar à escolha da placa</Button>
      <p role="status" className="empty:sr-only">{message}</p>
    </Card>;
  }
  if (plans === null) return <p role="status">Carregando opções…</p>;
  if (!plans.length) return message ? <p role="alert">{message}</p> : (paidMode ? null : fallback) ?? <p>Compra temporariamente indisponível.</p>;

  const selected = plans.find(plan => plan.code === selectedPlan) ?? plans[0];
  function priceFor(plan: Plan) {
    return offer?.kind === 'new' ? Math.round(plan.priceCents * 88 / 100) : plan.priceCents - (paidCents ?? 0);
  }
  return <Card className={inline ? "border-0 bg-transparent p-0 shadow-none" : "text-brand-900"}>
    <form className={inline ? "grid gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,auto)]" : "grid gap-3"} onSubmit={create}>
      <div className="grid gap-1.5">
        <label htmlFor={fixedPlate ? 'upgrade-plate' : 'guest-plate'} className={inline ? "sr-only" : "font-semibold"}>Placa</label>
        <PlateInput wide={inline} id={fixedPlate ? 'upgrade-plate' : 'guest-plate'} name="plate"
          defaultValue={fixedPlate ?? (demo ? exampleVehicle.plate : undefined)} readOnly={Boolean(fixedPlate)}
          required maxLength={12} placeholder="ABC1D23" autoComplete="off" autoCapitalize="characters" />
      </div>
      <div className={inline ? (plans.length === 1 ? "contents" : "sm:order-3 sm:col-span-full") : "grid gap-2"}>
        {plans.length === 1 && inline ? <input type="hidden" name="product" value={selected.code} /> : <>
          <label htmlFor={fixedPlate ? 'upgrade-plan' : 'guest-plan'} className="block text-sm font-semibold">Tipo de consulta</label>
          <select id={fixedPlate ? 'upgrade-plan' : 'guest-plan'} name="product" value={selected.code}
            onChange={event => setSelectedPlan(event.target.value as Product)} className="rounded-lg border border-slate-300 bg-white p-3">
            {plans.map(plan => <option key={plan.code} value={plan.code}>{names[plan.code]} · {money(priceFor(plan))}</option>)}
          </select>
        </>}
      </div>
      <Button type="submit" className={inline ? "min-h-12 text-base" : undefined} disabled={busy}>
        {busy ? 'Criando pedido…' : inline ? 'Consultar por ' + money(priceFor(selected)) : 'Criar pedido'}
      </Button>
      <p role="alert" className="text-sm text-red-800 empty:sr-only sm:order-4 sm:col-span-full">{message}</p>
    </form>
  </Card>;
}

export function GuestHistory({ initialOrder, previewOrder }: { initialOrder?: string; previewOrder?: Order }) {
  const [orders, setOrders] = useState<Order[]>(previewOrder ? [previewOrder] : []);
  const [selected, setSelected] = useState<Order | null>(previewOrder ?? null);
  const [purchase, setPurchase] = useState<'new' | 'upgrade'>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const recoveryCode = useRef<string | null>(null);

  useEffect(() => {
    if (previewOrder) return;
    let active = true;
    async function load() {
      try {
        const list = await post<{ orders: Order[] }>({ action: 'history' });
        if (!active) return;
        setOrders(list.orders);
        if (initialOrder) {
          const result = await post<Order>({ action: 'view', orderId: initialOrder });
          if (active) setSelected(result);
        }
      } catch (error) {
        if (active) setMessage((error as Error).message);
      }
    }
    void load();
    return () => { active = false; };
  }, [initialOrder, previewOrder]);

  async function open(input: { orderId: string } | { code: string }) {
    if (previewOrder) {
      const match = 'code' in input ? input.code === demoCode : orders.some(order => order.id === input.orderId);
      setSelected(match ? previewOrder : null);
      setPurchase(undefined);
      setMessage(match ? '' : 'Use o código exibido nesta demonstração.');
      return;
    }
    if (busy) return;
    setBusy(true);
    recoveryCode.current = 'code' in input ? input.code : null;
    setSelected(null);
    setPurchase(undefined);
    setMessage('');
    try {
      setSelected(await post<Order>({ action: 'code' in input ? 'recover' : 'view', ...input }));
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Card className="space-y-3">
      <h2 className="text-xl font-bold">Neste navegador</h2>
      {orders.length ? <ul className="divide-y divide-slate-200">
        {orders.map(order => <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <div className="space-y-1">
            <p className="font-mono font-bold tracking-wider">{order.plate}</p>
            <p className="text-sm text-slate-600">{names[order.product]}</p>
          </div>
          <span className={'rounded-full px-3 py-1 text-xs font-semibold ' + (
            order.status === 'ready' ? 'bg-teal-100 text-teal-950'
              : order.generation === 'review' || order.status === 'failed' ? 'bg-amber-100 text-amber-950'
              : 'bg-slate-100 text-slate-700'
          )}>{statusLabel(order)}</span>
          <Button disabled={busy} variant="secondary" onClick={() => void open({ orderId: order.id })}>{order.status === 'ready' ? 'Abrir resultado' : 'Acompanhar'}</Button>
        </li>)}
      </ul> : <p>Nenhuma consulta disponível neste navegador.</p>}
      {orders.length > 0 && <Button variant="secondary" disabled={busy} onClick={async () => {
        try {
          if (!previewOrder) await post({ action: 'forget' });
          setSelected(null); setOrders([]); setPurchase(undefined); setMessage('Acesso removido deste navegador.');
          if (!previewOrder) window.history.replaceState(null, '', '/minhas-consultas');
        } catch (error) { setMessage((error as Error).message); }
      }}>Remover acesso deste navegador</Button>}
    </Card>
    <Card>
      <form className="grid gap-3" onSubmit={event => {
        event.preventDefault();
        const code = String(new FormData(event.currentTarget).get('code') ?? '').trim();
        void open({ code });
      }}>
        <label className="font-semibold" htmlFor="guest-code">Código de recuperação</label>
        <Input name="code" id="guest-code" required autoComplete="off" maxLength={43} />
        <Button type="submit" variant="secondary" disabled={busy}>Abrir consulta</Button>
      </form>
    </Card>
    <p role="status" className="empty:sr-only">{message || (busy ? 'Carregando consulta…' : '')}</p>
    {selected && <Card className="space-y-4">
      <h2 className="text-xl font-bold">{names[selected.product]} · {selected.plate}</h2>
      <p>{statusLabel(selected)}</p>
      {selected.checkoutLink && <Button asChild><a href={selected.checkoutLink}>Voltar ao pagamento</a></Button>}
      {selected.report
        ? <ReportDocument title="Resultado" report={selected.report} demo={Boolean(previewOrder)} details evidence={selected.product !== 'basic'}>
            {!selected.report.vehicleIdentity && !selected.report.vehicleDetails && <p>Placa consultada {selected.plate}</p>}
          </ReportDocument>
        : !['failed', 'refunded'].includes(selected.status) && <Button disabled={busy} variant="secondary" onClick={() => void open(recoveryCode.current
            ? { code: recoveryCode.current } : { orderId: selected.id })}>Atualizar status</Button>}
      {selected.canBuyAgain && <div className="flex flex-wrap gap-2">
        <Button onClick={() => setPurchase('new')}>Consultar outra placa com 12% de desconto</Button>
        {selected.product === 'basic' && <Button variant="secondary" onClick={() => setPurchase('upgrade')}>Comprar Procedência com abatimento</Button>}
      </div>}
      {purchase && <GuestOrderForm key={selected.id + purchase} demo={Boolean(previewOrder)} onDemoOrder={order => { setSelected(order); setPurchase(undefined); }} offer={{ kind: purchase, orderId: selected.id }}
        fixedPlate={purchase === 'upgrade' ? selected.plate : undefined}
        paidCents={purchase === 'upgrade' ? selected.priceCents : undefined} />}
    </Card>}
  </>;
}

export function GuestCheckoutDemo() {
  const [order, setOrder] = useState<Order | null>(null);
  return order
    ? <GuestHistory previewOrder={order} />
    : <GuestOrderForm demo onDemoOrder={result => setOrder({ ...result, canBuyAgain: true })} />;
}

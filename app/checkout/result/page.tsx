'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteShell } from '../../../components/layout/site-shell';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';

const legacyLabels: Record<string, string> = {
  pending: 'Aguardando confirmação do pagamento',
  paid: 'Pagamento confirmado',
  processing: 'Gerando relatório',
  ready: 'Relatório disponível',
  failed: 'Pedido em revisão',
  refunded: 'Pagamento estornado',
};

const paymentLabels = {
  pending: 'Aguardando confirmação',
  confirmed: 'Confirmado',
  review: 'Em revisão',
  refunded: 'Estornado',
};

const reportLabels = {
  waiting: 'Aguardando pagamento',
  processing: 'Em preparação',
  ready: 'Disponível',
  review: 'Em revisão',
  revoked: 'Acesso revogado',
};

const deliveryLabels = {
  waiting: 'Aguardando relatório',
  queued: 'Na fila de envio',
  sending: 'Enviando',
  sent: 'Enviado',
  review: 'Envio em revisão',
  revoked: 'Entrega cancelada',
};

type Progress = {
  payment: keyof typeof paymentLabels;
  report: keyof typeof reportLabels;
  delivery: keyof typeof deliveryLabels;
};

type OrderStatus = { status: string; progress?: Progress };

function OrderProgress({ progress }: { progress: Progress }) {
  const stages = [
    ['Pagamento', paymentLabels[progress.payment]],
    ['Relatório', reportLabels[progress.report]],
    ['Entrega por e-mail', deliveryLabels[progress.delivery]],
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {stages.map(([title, value]) => (
        <div key={title} className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <dt className="text-sm text-slate-600">{title}</dt>
          <dd className="font-semibold">{value ?? 'Situação indisponível'}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function CheckoutResult() {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  useEffect(() => {
    try {
      setOrderId(sessionStorage.getItem('placa_order') ?? '');
    } catch {
      setOrderId('');
    }
  }, []);

  async function refresh() {
    if (!orderId || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/orders/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(12_000),
      });
      if (!response.ok) throw Error();
      setOrder(await response.json());
    } catch {
      setError('Não foi possível atualizar a situação do pedido.');
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const progress = order?.progress;
  const canRecover = orderId === '' || (progress ? progress.report === 'ready' : order?.status === 'ready');
  let message = 'Atualize para consultar a situação do pedido.';
  if (orderId === null) message = 'Carregando pedido…';
  else if (!orderId) message = 'Pedido indisponível nesta sessão.';
  else if (busy) message = 'Atualizando situação…';
  else if (progress) message = 'Situação do pedido';
  else if (order) message = legacyLabels[order.status] ?? 'Situação do pedido indisponível.';

  return (
    <SiteShell compact>
      <Card className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Acompanhe seu pedido</h1>
        {orderId && (
          <dl>
            <dt className="text-sm text-slate-600">Identificador do pedido</dt>
            <dd className="break-all font-mono text-sm">{orderId}</dd>
          </dl>
        )}
        <div aria-live="polite" aria-atomic="true" className="space-y-3">
          <p className="font-semibold">{message}</p>
          {progress && <OrderProgress progress={progress} />}
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-800">
            {error} {order && 'A tela mostra a última situação consultada.'}
          </p>
        )}
        {orderId && <Button type="button" disabled={busy} onClick={() => void refresh()}>Atualizar situação</Button>}
        {progress?.delivery === 'sent' && <p className="text-slate-700">Confira o link enviado para seu e-mail.</p>}
        {canRecover && (
          <Link href="/report/recover" className="block text-sm font-semibold text-brand-700 underline">Solicitar um novo link</Link>
        )}
      </Card>
    </SiteShell>
  );
}

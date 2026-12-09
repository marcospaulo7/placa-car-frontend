'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SiteShell } from '../../../components/layout/site-shell';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';

const labels: Record<string, string> = {
  pending: 'Aguardando confirmação do pagamento',
  paid: 'Pagamento confirmado',
  processing: 'Gerando relatório',
  ready: 'Relatório disponível',
  failed: 'Pedido em revisão',
  refunded: 'Pagamento estornado',
};

export default function CheckoutResult() {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setOrderId(sessionStorage.getItem('placa_order') ?? '');
    } catch {
      setOrderId('');
    }
  }, []);

  async function refresh() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/orders/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
        cache: 'no-store',
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      setStatus(data.status);
    } catch {
      setStatus('');
      setError('Não foi possível consultar o pedido.');
    } finally {
      setBusy(false);
    }
  }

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
        <p role="status" className="font-semibold">
          {orderId === null ? 'Carregando pedido…' : orderId
            ? busy ? 'Atualizando situação…' : labels[status] ?? 'Atualize para consultar a situação do pedido.'
            : 'Pedido indisponível nesta sessão.'}
        </p>
        {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        {orderId && <Button type="button" disabled={busy} onClick={() => void refresh()}>Atualizar situação</Button>}
        {status === 'ready' && <p className="text-slate-700">Confira o link enviado para seu e-mail.</p>}
        {(status === 'ready' || orderId === '') && (
          <Link href="/report/recover" className="block text-sm font-semibold text-brand-700 underline">Solicitar um novo link</Link>
        )}
      </Card>
    </SiteShell>
  );
}

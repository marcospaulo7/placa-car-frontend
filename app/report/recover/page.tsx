'use client';

import { useState, type FormEvent } from 'react';
import { SiteShell } from '../../../components/layout/site-shell';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';

export default function Recover() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function requestLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/reports/recover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: form.get('orderId'), email: form.get('email') }),
        cache: 'no-store',
      });
      if (!response.ok) throw Error();
      setMessage('Se o pedido estiver elegível, enviaremos um novo link ao e-mail cadastrado.');
    } catch {
      setMessage('Não foi possível solicitar o link. Tente novamente mais tarde.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell compact>
      <Card className="space-y-5">
        <h1 className="text-3xl font-bold tracking-tight">Recuperar relatório</h1>
        <p className="text-slate-600">Informe o identificador do pedido e o e-mail utilizado na compra.</p>
        <form onSubmit={requestLink} className="grid gap-4">
          <label className="grid gap-2 text-sm font-semibold">
            Identificador do pedido
            <Input name="orderId" minLength={36} maxLength={36} required disabled={busy} />
          </label>
          <label className="grid gap-2 text-sm font-semibold">
            E-mail da compra
            <Input name="email" type="email" autoComplete="email" maxLength={254} required disabled={busy} />
          </label>
          <Button type="submit" disabled={busy} className="justify-self-start">
            {busy ? 'Solicitando…' : 'Solicitar link'}
          </Button>
        </form>
        <p role="status" className="text-sm text-slate-700 empty:sr-only">{message}</p>
      </Card>
    </SiteShell>
  );
}

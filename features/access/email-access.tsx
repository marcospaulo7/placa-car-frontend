'use client';

import { trackCommerceEvent } from '../../lib/analytics/commerce';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';

async function auth(body: object, signal?: AbortSignal) {
  return fetch('/api/email-auth', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), cache: 'no-store', redirect: 'error', signal,
  });
}

export async function currentEmail(signal?: AbortSignal): Promise<string | null> {
  const response = await auth({ action: 'session' }, signal);
  if (!response.ok) throw Error();
  const data = await response.json();
  return typeof data.email === 'string' ? data.email : null;
}

export function EmailAccess({ email, onChange }: { email: string | null | undefined; onChange: (email: string | null) => void }) {
  const [address, setAddress] = useState('');
  const [requested, setRequested] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (email !== undefined) return;
    const controller = new AbortController();
    currentEmail(controller.signal)
      .then(onChange)
      .catch(() => {
        if (controller.signal.aborted) return;
        onChange(null);
        setMessage('Não foi possível verificar a sessão.');
      });
    return () => controller.abort();
  }, [email, onChange]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const code = String(form.get('code') ?? '');
    setBusy(true);
    setMessage('');
    try {
      if (!requested) trackCommerceEvent('email_auth_started');
      const response = await auth(requested ? { action: 'verify', email: address, code } : { action: 'request', email: address });
      if (!response.ok) {
        setMessage(response.status === 429 ? 'Aguarde antes de tentar novamente.'
          : requested && response.status >= 400 && response.status < 500 ? 'Código inválido ou expirado.'
            : 'Não foi possível acessar por e-mail agora.');
        return;
      }
      if (!requested) {
        setRequested(true);
        setMessage('Confira sua caixa de entrada para encontrar o código.');
      } else {
        const data = await response.json();
        if (typeof data.email !== 'string') throw Error();
        onChange(data.email);
        setRequested(false);
        setMessage('');
      }
    } catch {
      setMessage('Não foi possível acessar por e-mail agora.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      const response = await auth({ action: 'logout' });
      if (!response.ok && response.status === 403) throw Error();
      onChange(null);
      setAddress('');
      setRequested(false);
      setMessage('Sessão encerrada neste navegador.');
    } catch {
      setMessage('Não foi possível sair. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-bold">Acesso por e-mail</h2>
      {email === undefined && <p role="status">Verificando acesso…</p>}
      {email && (
        <>
          <p className="break-words text-sm">Conectado como <strong>{email}</strong></p>
          <Button type="button" variant="secondary" disabled={busy} onClick={() => void logout()}>Sair</Button>
        </>
      )}
      {email === null && (
        <form method="post" className="grid gap-2" onSubmit={submit}>
          {requested ? (
            <>
              <p className="break-words text-sm">Código solicitado para <strong>{address}</strong>.</p>
              <label htmlFor="access-otp" className="text-sm font-semibold">Código de seis dígitos</label>
              <Input key="otp" id="access-otp" name="code" inputMode="numeric" autoComplete="one-time-code"
                pattern="[0-9]{6}" maxLength={6} required disabled={busy} />
            </>
          ) : (
            <>
              <label htmlFor="access-email" className="text-sm font-semibold">Seu e-mail</label>
              <Input key="email" id="access-email" type="email" autoComplete="email" maxLength={254} required
                value={address} disabled={busy} onChange={event => setAddress(event.target.value.trim())} />
            </>
          )}
          <Button type="submit" className="justify-self-start" disabled={busy}>
            {busy ? 'Aguarde…' : requested ? 'Confirmar código' : 'Enviar código'}
          </Button>
          {requested && (
            <Button type="button" variant="ghost" className="justify-self-start" disabled={busy}
              onClick={() => { setRequested(false); setMessage(''); }}>Alterar e-mail ou solicitar outro código</Button>
          )}
        </form>
      )}
      <p role="status" className="text-sm empty:sr-only">{message}</p>
    </Card>
  );
}

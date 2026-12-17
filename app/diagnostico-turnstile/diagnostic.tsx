'use client';

import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/button';
import { EmailAccess } from '../../features/access/email-access';
import { TurnstileWidget } from '../../features/access/turnstile-widget';

function verify(token: string, signal?: AbortSignal) {
  return fetch('/api/turnstile-diagnostic', {
    method: 'POST', cache: 'no-store', signal,
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }),
  });
}

export function Diagnostic() {
  const [email, setEmail] = useState<string | null>();
  const [siteKey, setSiteKey] = useState('');
  const [token, setToken] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!email) return;
    const controller = new AbortController();
    void verify('', controller.signal).then(async response => {
      const data = await response.json();
      if (!response.ok || typeof data.siteKey !== 'string') throw Error();
      setSiteKey(data.siteKey);
    }).catch(() => {
      if (!controller.signal.aborted) setMessage('O diagnóstico está indisponível. Confira sua sessão e tente novamente.');
    });
    return () => controller.abort();
  }, [email]);

  return <>
    <EmailAccess email={email} onChange={setEmail} />
    {email && siteKey && <div className="space-y-4">
      <TurnstileWidget key={attempt} siteKey={siteKey} onTokenChange={setToken} showDetails />
      <Button disabled={!token || busy} onClick={async () => {
        setBusy(true);
        setMessage('');
        try {
          const response = await verify(token);
          const result = await response.json();
          setMessage(response.ok && result.status === 'verified' ? 'Turnstile validado pelo servidor.'
            : response.status === 422 ? 'Desafio rejeitado pelo servidor. Resolva o novo desafio para tentar novamente.'
            : 'Não foi possível validar agora. Confira sua sessão ou tente novamente em instantes.');
        } catch {
          setMessage('A verificação está temporariamente indisponível.');
        } finally {
          setToken('');
          setAttempt(value => value + 1);
          setBusy(false);
        }
      }}>Validar desafio</Button>
    </div>}
    <p role="status">{message}</p>
  </>;
}

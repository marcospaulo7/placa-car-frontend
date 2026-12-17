'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { useCspNonce } from '../../lib/csp-nonce';
import { Button } from '../../components/ui/button';

type TurnstileApi = {
  render(container: HTMLElement, config: {
    sitekey: string;
    action: string;
    size: 'flexible';
    language: 'pt-br';
    callback: (token: string) => void;
    'error-callback': () => void;
    'expired-callback': () => void;
    'timeout-callback': () => void;
  }): string;
  remove(widget: string): void;
  reset(widget: string): void;
};

export function TurnstileWidget({ siteKey, onTokenChange }: { siteKey: string; onTokenChange: (token: string) => void }) {
  const nonce = useCspNonce();
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState('');
  const api = () => (window as Window & { turnstile?: TurnstileApi }).turnstile;

  useEffect(() => {
    const turnstile = api();
    if (!scriptReady || !turnstile || !container.current) return;
    try {
      widget.current = turnstile.render(container.current, {
        sitekey: siteKey,
        action: 'vehicle_preview',
        size: 'flexible',
        language: 'pt-br',
        callback(token) { onTokenChange(token); setError(''); },
        'error-callback'() { onTokenChange(''); setError('Não foi possível concluir a verificação de segurança.'); },
        'expired-callback'() { onTokenChange(''); setError('A verificação expirou. Verifique novamente.'); },
        'timeout-callback'() { onTokenChange(''); setError('A verificação expirou. Verifique novamente.'); },
      });
    } catch {
      setError('A verificação de segurança está indisponível.');
    }
    return () => {
      if (widget.current) turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [scriptReady, siteKey, onTokenChange]);

  return (
    <div className="space-y-2">
      <Script nonce={nonce} id="vehicle-preview-turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setScriptReady(Boolean(api()))}
        onError={() => setError('A verificação de segurança está indisponível.')} />
      <div ref={container} aria-label="Verificação de segurança" className="min-w-0" />
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      {error && widget.current && (
        <Button type="button" variant="secondary" onClick={() => {
          if (widget.current) api()?.reset(widget.current);
          onTokenChange('');
          setError('');
        }}>Verificar novamente</Button>
      )}
    </div>
  );
}

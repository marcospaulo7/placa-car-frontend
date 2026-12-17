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
    'error-callback': (code: string | number) => void;
    'expired-callback': () => void;
    'timeout-callback': () => void;
  }): string;
  remove(widget: string): void;
  reset(widget: string): void;
};

function challengeError(value: string | number, showDetails: boolean) {
  const code = String(value);
  const generic = 'Não foi possível concluir a verificação de segurança.';
  if (!showDetails || !/^\d{6}$/.test(code)) return generic;
  const details: Record<string, string> = {
    '110100': 'O Cloudflare rejeitou a chave pública do widget.',
    '110110': 'O Cloudflare não encontrou o widget para esta chave pública.',
    '110200': 'O Cloudflare não autorizou este domínio para o widget.',
    '110500': 'O navegador não é compatível com o desafio.',
    '200500': 'O iframe do Cloudflare não carregou. Confira se challenges.cloudflare.com está acessível neste navegador.',
  };
  return (details[code] ?? generic) + ' Código Cloudflare ' + code + '.';
}

export function TurnstileWidget({ siteKey, onTokenChange, showDetails = false }: {
  siteKey: string;
  onTokenChange: (token: string) => void;
  showDetails?: boolean;
}) {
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
        'error-callback'(code) { onTokenChange(''); setError(challengeError(code, showDetails)); },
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
  }, [scriptReady, siteKey, onTokenChange, showDetails]);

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

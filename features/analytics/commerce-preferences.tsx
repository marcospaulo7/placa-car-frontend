'use client';

import { useEffect, useState } from 'react';
import { commerceConsentEvent } from '../../lib/analytics/commerce';

function publish(consent: boolean) {
  document.documentElement.dataset.commerceAnalytics = consent ? 'allowed' : 'denied';
  window.dispatchEvent(new Event(commerceConsentEvent));
}

export function CommercePreferences() {
  const [consent, setConsent] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/analytics', { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(state => {
        if (!state?.enabled || controller.signal.aborted) return;
        const allowed = state.consent === true && navigator.doNotTrack !== '1';
        setConsent(allowed);
        publish(allowed);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  async function toggle() {
    if (busy || consent === null) return;
    const next = !consent;
    if (next && navigator.doNotTrack === '1') return;
    setBusy(true);
    setError('');
    if (!next) publish(false);
    try {
      const response = await fetch('/api/analytics', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'consent', enabled: next }),
      });
      if (!response.ok) throw Error();
      setConsent(next);
      publish(next);
    } catch {
      setError(next ? 'Não foi possível ativar as métricas. Tente novamente.' : 'A coleta nesta página foi desativada; não foi possível confirmar a revogação no servidor. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  if (consent === null || (typeof navigator !== 'undefined' && navigator.doNotTrack === '1')) return null;
  return <footer className="mx-auto max-w-7xl px-6 pb-6 text-sm text-slate-600">
    <p>Você pode permitir métricas de uso para ajudar a melhorar o Placa Car.</p>
    <button type="button" className="font-semibold underline" disabled={busy} onClick={() => void toggle()}>
      {consent ? 'Desativar métricas de uso' : 'Permitir métricas de uso'}
    </button>
    {error && <p role="status">{error}</p>}
  </footer>;
}

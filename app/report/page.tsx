'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteShell } from '../../components/layout/site-shell';
import { Card } from '../../components/ui/card';

import { ReportDocument, type ReportData } from '../../features/reports/report-document';

export default function ReportPage() {
  const [result, setResult] = useState<ReportData | null>(null);
  const [error, setError] = useState('');
  const request = useRef<Promise<ReportData> | null>(null);

  useEffect(() => {
    if (!request.current) {
      const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
      window.history.replaceState(null, '', window.location.pathname);
      if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
        setError('Link inválido ou expirado.');
        return;
      }
      request.current = fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
        cache: 'no-store',
        redirect: 'error',
      }).then(async (response) => {
        if (response.status === 404) throw Error('Link inválido ou expirado.');
        if (!response.ok) throw Error('Relatório temporariamente indisponível.');
        return response.json();
      });
    }

    let active = true;
    request.current.then((data) => {
      if (active) setResult(data);
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error && failure.message === 'Link inválido ou expirado.'
        ? failure.message
        : 'Relatório temporariamente indisponível.');
    });
    return () => { active = false; };
  }, []);

  return (
    <SiteShell compact>
      {!result && <h1 className="text-3xl font-bold tracking-tight">Relatório privado</h1>}
      {error ? (
        <Card className="space-y-3">
          <p role="alert">{error}</p>
          <Link href="/report/recover" className="font-semibold text-brand-700 underline">Recuperar acesso</Link>
        </Card>
      ) : result ? (
        <ReportDocument title="Relatório privado" heading="h1" report={result} details>
          <p className="text-slate-600">Os resultados refletem as fontes consultadas. Podem existir ocorrências fora da cobertura dessas fontes.</p>
        </ReportDocument>
      ) : <Card><p role="status">Carregando relatório…</p></Card>}
    </SiteShell>
  );
}

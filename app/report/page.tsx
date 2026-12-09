'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteShell } from '../../components/layout/site-shell';
import { Card } from '../../components/ui/card';

type Evidence = { status?: string; source?: string; details?: { occurrenceCount?: number } };
type Report = Partial<Record<'auction' | 'accident' | 'theft' | 'restrictions', Evidence>>;
const sections = [
  ['auction', 'Leilão'], ['accident', 'Sinistro'], ['theft', 'Roubo ou furto'], ['restrictions', 'Restrições'],
] as const;

function evidenceLabel(status?: string) {
  if (status === 'found') return 'Registro encontrado';
  if (status === 'not_found') return 'Nenhum registro encontrado na fonte consultada';
  return 'Informação indisponível';
}

export default function ReportPage() {
  const [result, setResult] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const request = useRef<Promise<Report> | null>(null);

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
      }).then(async (response) => {
        if (!response.ok) throw Error();
        return response.json();
      });
    }

    let active = true;
    request.current.then((data) => {
      if (active) setResult(data);
    }).catch(() => {
      if (active) setError('Relatório indisponível.');
    });
    return () => { active = false; };
  }, []);

  return (
    <SiteShell compact>
      <h1 className="text-3xl font-bold tracking-tight">Relatório privado</h1>
      {error ? (
        <Card className="space-y-3">
          <p role="alert">{error}</p>
          <Link href="/report/recover" className="font-semibold text-brand-700 underline">Recuperar acesso</Link>
        </Card>
      ) : result ? (
        <>
          <p className="text-slate-600">Os resultados refletem as fontes consultadas. Podem existir ocorrências fora da cobertura dessas fontes.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {sections.map(([key, label]) => {
              const item = result[key];
              return (
                <Card key={key} className="space-y-2">
                  <h2 className="text-lg font-bold">{label}</h2>
                  <p className="font-semibold">{evidenceLabel(item?.status)}</p>
                  {typeof item?.details?.occurrenceCount === 'number' && <p className="text-sm">Ocorrências encontradas · {item.details.occurrenceCount}</p>}
                  {item?.source && <p className="text-sm text-slate-600">Fonte consultada · {item.source}</p>}
                </Card>
              );
            })}
          </div>
        </>
      ) : <Card><p role="status">Carregando relatório…</p></Card>}
    </SiteShell>
  );
}

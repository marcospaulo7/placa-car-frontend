'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { LookupHero } from '../../components/layout/lookup-hero';
import { VehicleScanLoader } from '../../components/ui/vehicle-scan-loader';
import { Card } from '../../components/ui/card';
import { PlateInput } from '../../components/ui/vehicle-plate';
import { trackCommerceEvent } from '../../lib/analytics/commerce';
import { TurnstileWidget } from '../access/turnstile-widget';
import { coveredFeatures, type Coverage } from './commercial-coverage';

import { VehicleIdentityCard, VehicleReportPreview, type ReportInterest } from './report-preview';

type Vehicle = { plate: string; make: string; model: string; year?: number; modelYear?: number; manufactureYear?: number };
type Preview = { kind: 'identified'; vehicle: Vehicle } | { kind: 'unavailable' | 'not_found' | 'limited' };

const messages = {
  unavailable: 'A identificação gratuita está temporariamente indisponível.',
  not_found: 'A fonte consultada não encontrou este veículo.',
  limited: 'O limite de consultas gratuitas foi atingido. Tente novamente mais tarde.',
};

export function VehiclePreview({ siteKey, locked = false, plansId, coverage, reportCatalog = false, onChange, onResult, onInterest }: {
  siteKey: string;
  locked?: boolean;
  plansId?: string;
  coverage?: readonly Coverage[];
  reportCatalog?: boolean;
  onInterest?: (interest: ReportInterest) => void;
  onChange?: () => void;
  onResult?: (plate: string, receipt?: string) => void;
}) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<Preview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState('');
  const [challenge, setChallenge] = useState(0);
  const active = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => { if (result) heading.current?.focus(); }, [result]);

  async function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || locked || result || !token) return;
    const plate = input.toUpperCase().replace(/[\s-]/g, '');
    if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(plate)) {
      setError('Confira o formato da placa. Exemplo ABC1D23.');
      return;
    }
    const request = new AbortController();
    active.current = request;
    const started = performance.now();
    const duration = () => Math.round(performance.now() - started);
    trackCommerceEvent('vehicle_preview_started');
    setBusy(true);
    setToken('');
    setError('');
    try {
      const response = await fetch('/api/vehicle-preview', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plate, turnstileToken: token }),
        cache: 'no-store', redirect: 'error', signal: AbortSignal.any([request.signal, AbortSignal.timeout(48000)]),
      });
      const data = await response.json();
      if (request.signal.aborted) return;
      if (data.status === 'turnstile_required' || data.status === 'turnstile_invalid') {
        trackCommerceEvent('vehicle_preview_failed', { reason: data.status, durationMs: duration() });
        setError('Não foi possível validar a verificação. Resolva o desafio e tente novamente.');
        return;
      }
      if (data.status === 'turnstile_unavailable') {
        trackCommerceEvent('vehicle_preview_failed', { reason: 'turnstile_unavailable', durationMs: duration() });
        setError('A verificação de segurança está temporariamente indisponível. Tente mais tarde.');
        return;
      }
      if (response.ok && data.status === 'identified' && data.vehicle?.plate === plate) {
        trackCommerceEvent('vehicle_preview_completed', { durationMs: duration() });
        setResult({ kind: 'identified', vehicle: data.vehicle });
      } else if (data.status === 'not_found' || data.status === 'limited') {
        trackCommerceEvent('vehicle_preview_failed', { reason: data.status, durationMs: duration() });
        setResult({ kind: data.status });
      } else {
        trackCommerceEvent('vehicle_preview_failed', { reason: 'unavailable', durationMs: duration() });
        setResult({ kind: 'unavailable' });
      }
      const receipt = response.ok && data.status === 'identified' && data.vehicle?.plate === plate &&
        typeof data.previewReceipt === 'string' && data.previewReceipt.length <= 512 ? data.previewReceipt : undefined;
      onResult?.(plate, receipt);
    } catch {
      if (!request.signal.aborted) {
        trackCommerceEvent('vehicle_preview_failed', { reason: 'unavailable', durationMs: duration() });
        setResult({ kind: 'unavailable' });
        onResult?.(plate);
      }
    } finally {
      if (active.current === request) {
        active.current = null;
        setBusy(false);
        setChallenge(current => current + 1);
      }
    }
  }

  function openPlans(event: React.MouseEvent<HTMLAnchorElement>) {
    const heading = document.getElementById(event.currentTarget.hash.slice(1));
    if (!heading) return;
    event.preventDefault();
    heading.focus({ preventScroll: true });
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.scrollIntoView({ behavior: motion ? 'instant' : 'smooth' });
  }

  const vehicle = result?.kind === 'identified' ? result.vehicle : undefined;
  const data = vehicle ? [
    ['Placa', vehicle.plate], ['Marca', vehicle.make], ['Modelo', vehicle.model], ['Ano de fabricação', vehicle.manufactureYear], ['Ano-modelo', vehicle.modelYear ?? vehicle.year],
  ].filter(([, value]) => Boolean(value)) : [];
  const categories = coveredFeatures(coverage);

  const form = <>
    <form method="post" onSubmit={preview} className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-1">
      <div className={reportCatalog ? "motion-enter [--motion-order:3] space-y-1.5" : "space-y-1.5"}>
        <label htmlFor="preview-plate" className="block text-sm font-semibold">Placa do veículo</label>
        <PlateInput wide id="preview-plate" value={input} maxLength={12} placeholder="ABC1D23" autoCapitalize="characters" disabled={locked}
          onChange={event => {
            if (active.current) {
              active.current.abort();
              active.current = null;
              setBusy(false);
              setToken('');
              setChallenge(current => current + 1);
            }
            setInput(event.target.value);
            setResult(null);
            setError('');
            onChange?.();
          }} />
      </div>
      {!result && <div className="relative min-h-16 sm:col-span-2 lg:col-span-1">
        <div className={busy ? "invisible" : undefined}>
          <TurnstileWidget key={challenge} siteKey={siteKey} onTokenChange={setToken} />
        </div>
        {busy && <VehicleScanLoader /> }
      </div>}
      <Button type="submit" className={`min-h-12 ${reportCatalog ? "motion-enter [--motion-order:4]" : ""} sm:col-start-2 sm:row-start-1 lg:col-start-1 lg:row-start-auto`} disabled={!token || busy || locked || result !== null}>
        {busy ? 'Identificando…' : reportCatalog ? 'Consultar placa gratuitamente' : 'Consultar placa'}
      </Button>
    </form>
    <p role="alert" className="mt-2 text-sm text-red-800 empty:sr-only">{error}</p>
  </>;

  return <div className="space-y-6">
    {reportCatalog ? <LookupHero>{form}</LookupHero> : form}
    {reportCatalog && vehicle && <>
      <VehicleIdentityCard vehicle={vehicle} heading={heading} />
      <VehicleReportPreview onInterest={onInterest} />
    </>}
    {result && !(reportCatalog && vehicle) && <Card className="motion-enter space-y-4">
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold">
        {result.kind === 'identified' ? 'Identificação gratuita do veículo' : 'Identificação veicular'}
      </h2>
      {result.kind === 'identified'
        ? <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {data.map(([label, value]) => <div key={label} className="min-w-0">
              <dt className="text-sm text-slate-600">{label}</dt>
              <dd className="wrap-break-word font-semibold">{value}</dd>
            </div>)}
          </dl>
        : <p role="status">{messages[result.kind]}</p>}
      {categories.length > 0 && <div className="space-y-2 border-t border-slate-200 pt-4">
        <h3 className="text-sm font-semibold">Dados do relatório Completo</h3>
        <p className="text-sm text-slate-600">O conteúdo disponível depende da cobertura das fontes para a placa consultada.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {categories.map(category => {
            const content = <>
              <span className="flex items-center gap-2 font-semibold"><LockKeyhole size={16} aria-hidden="true" />{category.name}</span>
              <span className="text-sm leading-snug text-slate-600">{category.description}</span>
            </>;
            return <li key={category.name}>{plansId
              ? <a href={'#' + plansId} onClick={openPlans} aria-label={category.name + ': ver planos'}
                  className="grid h-full gap-1 rounded-lg border border-slate-200 bg-canvas p-3 hover:border-brand-700 hover:underline">{content}</a>
              : <div className="grid h-full gap-1 rounded-lg border border-slate-200 bg-canvas p-3">{content}</div>}</li>;
          })}
        </ul>
      </div>}
      {!reportCatalog && (plansId
        ? <Button asChild><a href={'#' + plansId} onClick={openPlans}>Ver oferta do relatório</a></Button>
        : <p className="text-sm text-slate-600">A compra de relatórios está temporariamente indisponível.</p>)}
    </Card>}
  </div>;
}

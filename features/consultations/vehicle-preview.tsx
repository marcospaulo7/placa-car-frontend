'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { PlateInput } from '../../components/ui/vehicle-plate';

type Preview = { kind: 'identified'; label: string } | { kind: 'unavailable' | 'not_found' | 'limited' };

const historyCategories = ['Leilão', 'Sinistro', 'Roubo ou furto', 'Restrições'];

const messages = {
  unavailable: 'A prévia está temporariamente indisponível.',
  not_found: 'A fonte da prévia não encontrou esta placa.',
  limited: 'O limite de prévias foi atingido.',
};

export function VehiclePreview({ locked = false, plansId, onChange, onResult }: {
  locked?: boolean;
  plansId?: string;
  onChange: () => void;
  onResult: (plate: string) => void;
}) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<Preview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => { if (result) heading.current?.focus(); }, [result]);

  async function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || result || locked) return;
    const plate = input.toUpperCase().replace(/[\s-]/g, '');
    if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(plate)) {
      setError('Confira o formato da placa. Exemplo ABC1D23.');
      return;
    }
    const request = new AbortController();
    active.current = request;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/vehicle-preview', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plate }),
        cache: 'no-store', redirect: 'error', signal: AbortSignal.any([request.signal, AbortSignal.timeout(48000)]),
      });
      const data = await response.json();
      if (request.signal.aborted) return;
      if (response.ok && data.status === 'identified' && data.vehicle) {
        const { make, model, year } = data.vehicle;
        const label = [make, model, Number.isInteger(year) && year > 0 ? year : null]
          .filter(value => typeof value === 'number' || (typeof value === 'string' && value.trim())).join(' ');
        setResult(label ? { kind: 'identified', label } : { kind: 'unavailable' });
      } else if (data.status === 'not_found' || data.status === 'limited') setResult({ kind: data.status });
      else setResult({ kind: 'unavailable' });
      onResult(plate);
    } catch {
      if (!request.signal.aborted) {
        setResult({ kind: 'unavailable' });
        onResult(plate);
      }
    } finally {
      if (active.current === request) {
        active.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <div className="space-y-3">
      <form method="post" onSubmit={preview} className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-1.5">
          <label htmlFor="preview-plate" className="block text-sm font-semibold">Placa do veículo</label>
          <PlateInput wide id="preview-plate" value={input} maxLength={12} placeholder="ABC1D23" autoCapitalize="characters" disabled={locked}
            onChange={event => {
              active.current?.abort();
              active.current = null;
              setBusy(false);
              setInput(event.target.value);
              setResult(null);
              setError('');
              onChange();
            }} />
        </div>
        <Button type="submit" className="min-h-12" disabled={busy || locked || result !== null}>
          {busy ? 'Identificando…' : 'Identificar veículo'}
        </Button>
      </form>
      <p role="alert" className="text-sm text-red-800 empty:sr-only">{error}</p>
      {result && (
        <Card className="space-y-3">
          <h2 ref={heading} tabIndex={-1} className="text-xl font-bold">
            {result.kind === 'identified' ? 'Veículo identificado' : 'Prévia da placa'}
          </h2>
          <p>{result.kind === 'identified' ? result.label : messages[result.kind]}</p>
          <div className="space-y-2 border-t border-slate-200 pt-3">
            <h3 className="text-sm font-semibold">Categorias fora da prévia</h3>
            <ul className="flex flex-wrap gap-2">
              {historyCategories.map(category => (
                <li key={category} className="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-2.5 py-1.5 text-sm text-slate-700">
                  <LockKeyhole size={14} aria-hidden="true" />{category}
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600">Essas informações dependem da cobertura e da disponibilidade de um plano de histórico.</p>
          </div>
          {plansId
            ? <Button asChild><a href={'#' + plansId}>Desbloquear consulta</a></Button>
            : <p className="text-sm text-slate-600">A compra de consultas está temporariamente indisponível.</p>}
        </Card>
      )}
    </div>
  );
}

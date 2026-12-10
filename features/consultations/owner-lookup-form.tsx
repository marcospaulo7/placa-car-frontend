'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LoaderCircle, Search } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { PlateInput } from '../../components/ui/vehicle-plate';
import { Input } from '../../components/ui/input';
import { commercialResponseError, lookupUnavailableMessage } from './commercial-response';
import { OwnerReportCheckout } from './owner-report-checkout';
import { VehicleSummary, type Vehicle } from './vehicle-summary';

type LookupView =
  | { kind: 'idle' | 'busy' | 'pending' }
  | { kind: 'error'; message: string; field?: 'plate' | 'token' }
  | { kind: 'ready'; vehicle: Vehicle; consultationId: string };

export function OwnerLookupForm({ publicLookup = false, inline = false }: { publicLookup?: boolean; inline?: boolean }) {
  const keys = useRef(new Map<string, string>());
  const orderKeys = useRef(new Map<string, string>());
  const inFlight = useRef(false);
  const tokenField = useRef<HTMLInputElement>(null);
  const plateField = useRef<HTMLInputElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<LookupView>({ kind: 'idle' });

  const busy = view.kind === 'busy';
  const fieldError = view.kind === 'error' ? view.field : undefined;

  useEffect(() => {
    if (view.kind === 'ready') resultHeading.current?.focus();
    if (view.kind === 'error' && view.field === 'token') tokenField.current?.focus();
    if (view.kind === 'error' && view.field === 'plate') plateField.current?.focus();
  }, [view]);

  async function consult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const token = tokenField.current?.value.trim() ?? '';
    const plate = (plateField.current?.value ?? '').toUpperCase().replace(/[\s-]/g, '');

    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate)) {
      setView({ kind: 'error', field: 'plate', message: 'Confira o formato da placa. Exemplos válidos são ABC1234 e ABC1D23.' });
      return;
    }
    if (!publicLookup && !/^[a-f0-9]{64}$/.test(token)) {
      setView({ kind: 'error', field: 'token', message: 'O código deve conter 64 caracteres. Confira se você copiou o código completo.' });
      return;
    }

    inFlight.current = true;
    setView({ kind: 'busy' });
    try {
      const key = keys.current.get(plate) ?? crypto.randomUUID();
      keys.current.set(plate, key);
      const response = await fetch('/api/consultations', {
        method: 'POST',
        cache: 'no-store',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', ...(!publicLookup ? { Authorization: 'Bearer ' + token } : {}) },
        body: JSON.stringify({ plate, key }),
      });
      const result = await response.json();
      if (response.status === 403 && result.code === 'OWNER_ACCESS_REQUIRED') {
        setView({ kind: 'error', field: 'token', message: 'Acesso negado. Confira o código de acesso da consulta privada.' });
      } else if (!response.ok) {
        setView({ kind: 'error', message: commercialResponseError('lookup', response.status, result).message });
      } else if (result.status === 'ready' && result.vehicle && typeof result.id === 'string') {
        setView({ kind: 'ready', vehicle: { ...result.vehicle, market: !publicLookup ? result.market : undefined }, consultationId: result.id });
      } else if (result.status === 'pending') {
        setView({ kind: 'pending' });
      } else {
        setView({ kind: 'error', message: lookupUnavailableMessage });
      }
    } catch {
      setView({ kind: 'error', message: lookupUnavailableMessage });
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <>
      <Card className={inline ? "border-0 bg-transparent p-0 shadow-none" : undefined}>
        <form method="post" className={inline ? "grid gap-x-3 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,auto)]" : "space-y-4"} onSubmit={consult} aria-busy={busy}>
          {!publicLookup && <div className="grid gap-1.5">
            <label htmlFor="owner-token" className="text-sm font-semibold">Código de acesso</label>
            <Input ref={tokenField} id="owner-token" type="password" autoComplete="off"
              spellCheck={false} required maxLength={80} disabled={busy} aria-invalid={fieldError === 'token'}
              aria-describedby={fieldError === 'token' ? 'owner-lookup-error' : undefined}
              onChange={() => { if (fieldError === 'token') setView({ kind: 'idle' }); }} />
          </div>}
          <div className="grid gap-1.5">
            <label htmlFor="owner-plate" className={inline ? "sr-only" : "text-sm font-semibold"}>Placa do veículo</label>
            <PlateInput wide={inline} ref={plateField} id="owner-plate" autoComplete="off" autoCapitalize="characters"
              spellCheck={false} required maxLength={12} disabled={busy} placeholder="ABC1D23"
              aria-invalid={fieldError === 'plate'}
              aria-describedby={fieldError === 'plate' ? 'owner-plate-hint owner-lookup-error' : 'owner-plate-hint'}
              onChange={() => setView({ kind: 'idle' })} />
            <p id="owner-plate-hint" className={inline ? "sr-only" : "text-sm text-slate-600"}>Formato antigo (ABC1234) ou Mercosul (ABC1D23).</p>
          </div>
          {!publicLookup && <p className="text-sm text-slate-600">Cada nova consulta pode consumir crédito da Placadata.</p>}
          <Button type="submit" className={inline ? "min-h-12 w-full text-base" : "min-h-12 w-full sm:w-auto"} disabled={busy}>
            {busy ? <LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
            {busy ? 'Consultando…' : view.kind === 'pending' ? 'Verificar consulta' : 'Consultar placa'}
          </Button>
          <p id="owner-lookup-error" role="alert" className="text-sm font-semibold text-red-800 empty:sr-only sm:col-span-full">
            {view.kind === 'error' ? view.message : ''}
          </p>
        </form>
        <p role="status" className="mt-3 text-sm text-brand-700 empty:sr-only">
          {busy && 'Consultando a identificação do veículo.'}
          {view.kind === 'pending' && 'A consulta está em processamento. Você pode verificar novamente com a mesma placa.'}
        </p>
      </Card>
      {view.kind === 'ready' && (
        <>
          <VehicleSummary vehicle={view.vehicle} headingRef={resultHeading} scope={publicLookup ? "identity" : "full"} />
          <OwnerReportCheckout
            key={view.consultationId}
            consultationId={view.consultationId}
            orderKeys={orderKeys.current}
            accessCode={() => tokenField.current?.value.trim() ?? ''}
            publicLookup={publicLookup}
          />
        </>
      )}
    </>
  );
}

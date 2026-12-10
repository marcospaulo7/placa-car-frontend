'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { money, VehicleSummary, type Vehicle } from '../consultations/vehicle-summary';
import { ReportEvidence, type ReportEvidenceData } from './report-evidence';

type Plan = { code: 'provenance' | 'complete'; name: string; priceCents: number };
type State =
  | { step: 'start' }
  | { step: 'choose'; vehicle: Vehicle; plans: Plan[]; consultationToken: string }
  | { step: 'checkout'; plan: Plan; orderToken: string }
  | { step: 'ready'; recoveryCode: string }
  | { step: 'report'; plan: Plan; report: ReportEvidenceData & { vehicleDetails?: Vehicle } };

export function DemoJourney() {
  const [state, setState] = useState<State>({ step: 'start' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [recovery, setRecovery] = useState('');

  async function advance<T extends State>(request: Record<string, string>, step: T['step']) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/demo/flow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        redirect: 'error',
      });
      if (response.status === 410) {
        setError('Código de exemplo inválido ou expirado. Reinicie a demonstração para obter outro.');
        return;
      }
      if (!response.ok) throw Error();
      const payload = await response.json();
      if (payload.simulated !== true) throw Error();
      setState({
        ...payload,
        step,
        ...(step === 'ready' ? { recoveryCode: payload.notification?.recoveryCode } : {}),
      } as T);
    } catch {
      setError('A demonstração está temporariamente indisponível. Tente novamente em instantes.');
    } finally {
      setBusy(false);
    }
  }

  function recover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy && recovery.trim()) void advance({ action: 'report', recoveryCode: recovery.trim() }, 'report');
  }

  return (
    <section id="fluxo" aria-labelledby="demo-flow-heading" className="scroll-mt-4 space-y-4">
      <h2 id="demo-flow-heading" className="text-2xl font-bold">Experimente o fluxo completo</h2>
      <p className="text-slate-600">Todos os dados desta experiência são simulados. Você não precisa informar placa, cartão ou e-mail.</p>
      <div aria-busy={busy} className="space-y-4">
        {state.step === 'start' && (
          <Button disabled={busy} onClick={() => void advance({ action: 'consult' }, 'choose')}>
            Consultar veículo de exemplo
          </Button>
        )}
        {state.step === 'choose' && (
          <>
            <VehicleSummary vehicle={state.vehicle} scope="identity" />
            <div className="grid gap-4 sm:grid-cols-2">
              {state.plans.map(plan => (
                <Card key={plan.code} className="space-y-3">
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <p className="text-sm text-slate-600">
                    {plan.code === 'complete' ? 'Procedência, ficha técnica e referência FIPE.' : 'Leilão, sinistro, roubo ou furto e restrições.'}
                  </p>
                  <p className="font-semibold">{money(plan.priceCents)} <span className="font-normal text-slate-600">· valor de exemplo</span></p>
                  <Button disabled={busy} onClick={() => void advance({
                    action: 'order', plan: plan.code, consultationToken: state.consultationToken,
                  }, 'checkout')}>Escolher {plan.name}</Button>
                </Card>
              ))}
            </div>
          </>
        )}
        {state.step === 'checkout' && (
          <Card className="space-y-3">
            <h3 className="text-lg font-bold">Pagamento simulado</h3>
            <p>{state.plan.name} · {money(state.plan.priceCents)}</p>
            <Button disabled={busy} onClick={() => void advance({
              action: 'confirm', orderToken: state.orderToken,
            }, 'ready')}>Simular pagamento aprovado</Button>
          </Card>
        )}
        {state.step === 'ready' && (
          <Card className="space-y-3">
            <h3 className="text-lg font-bold">Relatório da demonstração pronto</h3>
            <p className="text-sm text-slate-600">A caixa de entrada simulada recebeu o código. Você pode copiar e usar o código no formulário de recuperação abaixo.</p>
            <label htmlFor="demo-generated-code" className="block text-sm font-semibold">Código da caixa de entrada simulada</label>
            <Input id="demo-generated-code" value={state.recoveryCode} readOnly onFocus={event => event.currentTarget.select()} />
            <Button disabled={busy} onClick={() => void advance({ action: 'report', recoveryCode: state.recoveryCode }, 'report')}>Abrir relatório</Button>
          </Card>
        )}
        {state.step === 'report' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold">{state.plan.name} · relatório fictício</h3>
            {state.report.vehicleDetails && (
              <VehicleSummary vehicle={state.report.vehicleDetails} scope={state.plan.code === 'complete' ? 'report' : 'identity'} />
            )}
            <ReportEvidence heading="h3" report={state.report} />
          </div>
        )}
      </div>
      <p role="status" className="text-sm text-slate-600 empty:sr-only">{busy && 'Processando etapa da demonstração.'}</p>
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
      <Card>
        <form className="space-y-3" method="post" onSubmit={recover}>
          <h3 className="font-bold">Recuperar relatório de exemplo</h3>
          <label htmlFor="demo-recovery-code" className="block text-sm">Código da demonstração</label>
          <Input id="demo-recovery-code" value={recovery} onChange={event => setRecovery(event.target.value)} maxLength={512} required />
          <Button type="submit" variant="secondary" disabled={busy || !recovery.trim()}>Recuperar exemplo</Button>
        </form>
      </Card>
      {state.step !== 'start' && (
        <Button type="button" variant="secondary" disabled={busy} onClick={() => { setState({ step: 'start' }); setError(''); }}>
          Reiniciar demonstração
        </Button>
      )}
    </section>
  );
}

'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { checkoutDisabledMessage, checkoutUnavailableMessage, CommercialResponseError, postCommercial } from './commercial-response';
import { money } from './vehicle-summary';

type PlanCode = 'provenance' | 'complete';
type ReportPlan = { code: PlanCode; priceCents: number; includesRecall?: boolean };
type OfferState = { status: 'loading' | 'disabled' | 'unavailable' } | { status: 'available'; plans: ReportPlan[] };

const planNames: Record<PlanCode, string> = { provenance: 'Procedência', complete: 'Completo' };

export function OwnerReportCheckout({ consultationId, accessCode, orderKeys, publicLookup = false }: {
  consultationId: string;
  accessCode: () => string;
  orderKeys: Map<string, string>;
  publicLookup?: boolean;
}) {
  const [offer, setOffer] = useState<OfferState>({ status: 'loading' });
  const [selectedCode, setSelectedCode] = useState<PlanCode>('provenance');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products', { cache: 'no-store', signal: controller.signal, redirect: 'error' })
      .then(async response => {
        if (!response.ok) throw Error();
        const { products, publicCheckout } = await response.json();
        if (publicLookup && publicCheckout !== true) {
          setOffer({ status: 'disabled' });
          return;
        }
        const plans = (products as { code: string; active: boolean; priceCents: number; includesRecall?: boolean }[])
          .filter((product): product is ReportPlan & { active: true } =>
            (product.code === 'provenance' || product.code === 'complete') && product.active === true &&
            Number.isSafeInteger(product.priceCents) && product.priceCents > 0);
        setOffer(plans.length
          ? { status: 'available', plans }
          : { status: 'disabled' });
      })
      .catch(() => { if (!controller.signal.aborted) setOffer({ status: 'unavailable' }); });
    return () => controller.abort();
  }, [consultationId, publicLookup]);

  const plan = offer.status === 'available'
    ? offer.plans.find(item => item.code === selectedCode) ?? offer.plans[0]
    : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !plan) return;
    const token = accessCode();
    if (!publicLookup && !/^[a-f0-9]{64}$/.test(token)) {
      setError('Confira o código de acesso da consulta privada.');
      return;
    }
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    const fingerprint = JSON.stringify([consultationId, plan.code, email, plan.includesRecall === true]);
    const key = orderKeys.get(fingerprint) ?? crypto.randomUUID();
    orderKeys.set(fingerprint, key);
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const order = await postCommercial<{ id: string; url: string }>('checkout', {
        consultationId, product: plan.code, email, key, includesRecall: plan.includesRecall === true,
      }, publicLookup ? undefined : token);
      if (typeof order.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(order.id) || typeof order.url !== 'string') {
        throw Error(checkoutUnavailableMessage);
      }
      const url = new URL(order.url);
      if (url.protocol !== 'https:' || url.username || url.password || url.port ||
          !['mercadopago.com.br', 'www.mercadopago.com.br', 'sandbox.mercadopago.com.br', 'sandbox.mercadopago.com'].includes(url.hostname)) {
        throw Error(checkoutUnavailableMessage);
      }
      sessionStorage.setItem('placa_order', order.id);
      window.location.assign(url.href);
    } catch (failure) {
      setError(failure instanceof CommercialResponseError ? failure.message : checkoutUnavailableMessage);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  if (publicLookup && offer.status !== 'available') return null;

  return (
    <Card className="space-y-3">
      <h2 className="text-xl font-bold">Relatório veicular</h2>
      {offer.status === 'loading' && <p role="status">Verificando disponibilidade.</p>}
      {offer.status === 'disabled' && <p>{checkoutDisabledMessage}</p>}
      {offer.status === 'unavailable' && <p>{checkoutUnavailableMessage}</p>}
      {offer.status === 'available' && plan && (
        <>
          <p className="text-sm text-slate-600">
            Consulte registros de leilão, sinistro, roubo ou furto e restrições, conforme a cobertura da fonte.
          </p>
          {offer.plans.length > 1 ? (
            <div className="grid gap-2">
              <label htmlFor="owner-report-plan">Plano do relatório</label>
              <select id="owner-report-plan" className="rounded-md border border-slate-400 bg-white p-2"
                value={plan.code} disabled={busy} onChange={event => {
                  const code = event.target.value;
                  if (code === 'provenance' || code === 'complete') {
                    setSelectedCode(code);
                    setError('');
                  }
                }}>
                {offer.plans.map(item => (
                  <option key={item.code} value={item.code}>{planNames[item.code]} · {money(item.priceCents)}</option>
                ))}
              </select>
            </div>
          ) : <p className="font-semibold">{planNames[plan.code]} · {money(plan.priceCents)}</p>}
          {plan.includesRecall === true && (
            <p className="text-sm text-slate-600">Este plano inclui a consulta a registros de recall, conforme a cobertura da fonte.</p>
          )}
          <form method="post" className="grid gap-2" onSubmit={submit} aria-busy={busy}>
            <label htmlFor="owner-report-email">E-mail para receber o relatório</label>
            <Input id="owner-report-email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={busy} />
            <Button type="submit" disabled={busy} className="justify-self-start">
              {busy ? 'Abrindo pagamento…' : 'Continuar para pagamento'}
            </Button>
          </form>
        </>
      )}
      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </Card>
  );
}

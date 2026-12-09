'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { checkoutDisabledMessage, checkoutUnavailableMessage, CommercialResponseError, postCommercial } from './commercial-response';
import { money } from './vehicle-summary';

type OfferState = { status: 'loading' | 'disabled' | 'unavailable' } | { status: 'available'; priceCents: number };

export function OwnerReportCheckout({ consultationId, accessCode, orderKeys }: {
  consultationId: string;
  accessCode: () => string;
  orderKeys: Map<string, string>;
}) {
  const [offer, setOffer] = useState<OfferState>({ status: 'loading' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products', { cache: 'no-store', signal: controller.signal, redirect: 'error' })
      .then(async response => {
        if (!response.ok) throw Error();
        const { products } = await response.json();
        const plan = (products as { code: string; active: boolean; priceCents: number }[])
          .find(product => product.code === 'provenance' && product.active === true);
        setOffer(plan && Number.isSafeInteger(plan.priceCents) && plan.priceCents > 0
          ? { status: 'available', priceCents: plan.priceCents }
          : { status: 'disabled' });
      })
      .catch(() => { if (!controller.signal.aborted) setOffer({ status: 'unavailable' }); });
    return () => controller.abort();
  }, [consultationId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || offer.status !== 'available') return;
    const token = accessCode();
    if (!/^[a-f0-9]{64}$/.test(token)) {
      setError('Confira o código de acesso da consulta privada.');
      return;
    }
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    const fingerprint = JSON.stringify([consultationId, email]);
    const key = orderKeys.get(fingerprint) ?? crypto.randomUUID();
    orderKeys.set(fingerprint, key);
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const order = await postCommercial<{ id: string; url: string }>('checkout', {
        consultationId, product: 'provenance', email, key,
      }, token);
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

  return (
    <Card className="space-y-3">
      <h2 className="text-xl font-bold">Relatório de procedência</h2>
      {offer.status === 'loading' && <p role="status">Verificando disponibilidade.</p>}
      {offer.status === 'disabled' && <p>{checkoutDisabledMessage}</p>}
      {offer.status === 'unavailable' && <p>{checkoutUnavailableMessage}</p>}
      {offer.status === 'available' && (
        <>
          <p className="text-sm text-slate-600">
            Consulte registros de leilão, sinistro, roubo ou furto e restrições, conforme a cobertura da fonte.
          </p>
          <p className="font-semibold">{money(offer.priceCents)}</p>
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

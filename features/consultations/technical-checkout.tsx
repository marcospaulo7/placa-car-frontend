'use client';

import { useCallback, useRef, useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { EmailAccess } from '../access/email-access';
import { CheckoutPriceChanged, EmailRequired, GuestCheckoutConfirmation, postGuestOrder, type Checkout } from './guest-orders';
import { commerceAnalyticsAllowed } from '../../lib/analytics/commerce';
import type { ReportAttribution } from './report-preview';
import { money } from './vehicle-summary';

export function TechnicalCheckout({ product = 'technical', plate, receipt, priceCents, onBusy, onClose, onPriceChanged, checkoutKey, attribution }: {
  product?: 'technical' | 'full'; plate: string; receipt: string; priceCents: number; onBusy: (busy: boolean) => void; onClose: () => void;
  onPriceChanged: () => Promise<void>;
  attribution?: ReportAttribution;
  checkoutKey: (email: string, price: number) => string;
}) {
  const title=product==='full'?'Histórico do Veículo':'Raio-X do Veículo';
  const [email, setEmail] = useState<string | null>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [checkout, setCheckout] = useState<Checkout>();
  const submitting = useRef(false);
  const onEmailChange = useCallback((value: string | null) => {
    setEmail(value);
    if (value) setMessage('');
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    onBusy(true);
    setMessage('');
    try {
      const key = checkoutKey(email, priceCents);
      const order = await postGuestOrder<Checkout>({
        action: 'checkout', product, plate, previewReceipt: receipt, expectedPriceCents: priceCents, key,
        ...(attribution && commerceAnalyticsAllowed() ? { attribution } : {}),
      });
      setCheckout(order);
    } catch (error) {
      if (error instanceof EmailRequired) setEmail(null);
      if (error instanceof CheckoutPriceChanged) await onPriceChanged();
      setMessage(error instanceof Error ? error.message : 'Não foi possível preparar o pedido.');
    } finally {
      submitting.current = false;
      setBusy(false);
      onBusy(false);
    }
  }

  if (checkout) return <GuestCheckoutConfirmation checkout={{ ...checkout, plate, product }}
    onBack={onClose} />;

  return <Card className="space-y-4 border-t-4 border-t-brand-600 shadow-automotive" aria-label={"Preparar pedido de "+title}>
    <h3 className="font-display text-2xl font-bold">{title} · {money(priceCents)}</h3>
    <p className="flex items-center gap-2 text-sm font-semibold text-brand-700"><ShieldCheck size={18} aria-hidden="true" /> Pagamento via Mercado Pago</p>
    <p className="text-sm text-slate-700">Placa {plate}. Confirme seu e-mail para acessar o pedido e o relatório.</p>
    {!busy && <EmailAccess email={email} onChange={onEmailChange} />}
    <form onSubmit={create} className="flex flex-wrap gap-2">
      <Button type="submit" disabled={busy || !email}>{busy ? 'Preparando pedido…' : 'Continuar para pagamento'}</Button>
      <Button variant="ghost" type="button" disabled={busy} onClick={onClose}>Voltar aos planos</Button>
    </form>
    <p role="alert" className="text-sm text-red-800 empty:sr-only">{message}</p>
  </Card>;
}

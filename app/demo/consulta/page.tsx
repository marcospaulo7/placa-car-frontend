import type { Metadata } from 'next';
import { SiteShell } from '../../../components/layout/site-shell';
import { GuestCheckoutDemo } from '../../../features/consultations/guest-orders';

export const metadata: Metadata = {
  title: 'Prévia da consulta por placa',
  robots: { index: false, follow: false },
};

export default function GuestCheckoutPreview() {
  return <SiteShell compact>
    <header className="space-y-3 rounded-2xl bg-brand-900 px-6 py-6 text-white sm:px-8">
      <p className="text-sm font-semibold text-teal-200">Demonstração com dados fictícios</p>
      <h1 className="text-3xl font-bold tracking-tight">Consulta por placa</h1>
      <p>Veja como criar um pedido, salvar o código e acompanhar a consulta sem conta e sem e-mail.</p>
    </header>
    <GuestCheckoutDemo />
  </SiteShell>;
}

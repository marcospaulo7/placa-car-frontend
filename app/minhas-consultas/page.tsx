import { ClipboardList } from 'lucide-react';
import type { Metadata } from 'next';
import { SiteShell } from '../../components/layout/site-shell';
import { GuestHistory } from '../../features/consultations/guest-orders';

export const metadata: Metadata = { title: 'Minhas consultas', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function MyConsultations({ searchParams }: {
  searchParams: Promise<{ pedido?: string | string[] }>;
}) {
  const { pedido } = await searchParams;
  return <SiteShell compact>
    <header className="rounded-3xl bg-brand-900 p-6 text-white shadow-automotive sm:p-8">
      <ClipboardList size={25} aria-hidden="true" className="mb-3 text-mint" />
      <h1 className="font-display text-3xl font-bold tracking-tight">Minhas consultas</h1>
      <p className="mt-2 text-slate-200">Acompanhe seus pedidos e abra resultados disponíveis.</p>
    </header>
    <GuestHistory initialOrder={typeof pedido === 'string' ? pedido : undefined} />
  </SiteShell>;
}

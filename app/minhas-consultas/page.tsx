import type { Metadata } from 'next';
import { SiteShell } from '../../components/layout/site-shell';
import { GuestHistory } from '../../features/consultations/guest-orders';

export const metadata: Metadata = { title: 'Minhas consultas', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function MyConsultations({ searchParams }: {
  searchParams: Promise<{ pedido?: string | string[] }>;
}) {
  const { pedido } = await searchParams;
  return <SiteShell compact>
    <h1 className="text-3xl font-bold tracking-tight">Minhas consultas</h1>
    <p>Consulte os pedidos criados nos últimos 30 dias neste navegador ou use o código que você salvou.</p>
    <GuestHistory initialOrder={typeof pedido === 'string' ? pedido : undefined} />
  </SiteShell>;
}

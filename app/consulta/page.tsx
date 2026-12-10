import type { Metadata } from 'next';
import { SiteShell } from '../../components/layout/site-shell';
import { GuestOrderForm } from '../../features/consultations/guest-orders';
import { OwnerLookupForm } from '../../features/consultations/owner-lookup-form';

export const metadata: Metadata = {
  title: 'Consulta simples por placa',
  robots: { index: false, follow: false },
};

export default function PublicLookupPage() {
  return (
    <SiteShell compact>
      <header className="space-y-3 rounded-2xl bg-brand-900 px-6 py-6 text-white sm:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Consulta simples por placa</h1>
        <p className="max-w-xl leading-relaxed text-slate-200">
          Informe a placa para consultar a marca, o modelo e o ano do veículo.
        </p>
      </header>
      <GuestOrderForm fallback={<OwnerLookupForm publicLookup />} />
    </SiteShell>
  );
}

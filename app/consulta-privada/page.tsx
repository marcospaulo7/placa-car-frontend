import type { Metadata } from 'next';
import { SiteShell } from '../../components/layout/site-shell';
import { OwnerLookupForm } from '../../features/consultations/owner-lookup-form';

export const metadata: Metadata = {
  title: 'Consulta privada',
  robots: { index: false, follow: false },
};

export default function OwnerLookupPage() {
  return (
    <SiteShell compact>
      <h1 className="text-3xl font-bold">Consulta privada</h1>
      <p className="text-slate-600">Cada nova consulta pode consumir crédito da Placadata.</p>
      <OwnerLookupForm />
    </SiteShell>
  );
}

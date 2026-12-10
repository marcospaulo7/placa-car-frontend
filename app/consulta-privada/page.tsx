import Link from 'next/link';
import type { Metadata } from 'next';
import { LockKeyhole } from 'lucide-react';
import { SiteShell } from '../../components/layout/site-shell';
import { OwnerLookupForm } from '../../features/consultations/owner-lookup-form';

export const metadata: Metadata = {
  title: 'Consulta privada',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function OwnerLookupPage() {
  return (
    <SiteShell compact>
      <header className="space-y-3 rounded-2xl bg-brand-900 px-6 py-6 text-white sm:px-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-teal-100">
          <LockKeyhole size={18} aria-hidden="true" /> Piloto de identificação
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Consulta privada</h1>
        <p className="max-w-xl leading-relaxed text-slate-200">
          Confira a marca, o modelo e o ano do veículo retornados pela fonte de identificação.
        </p>
      </header>
      <Link href="/consulta" className="text-sm font-semibold text-brand-700 underline">Fazer consulta simples sem código</Link>
      <OwnerLookupForm />
    </SiteShell>
  );
}

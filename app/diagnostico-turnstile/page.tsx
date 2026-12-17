import type { Metadata } from 'next';
import { SiteShell } from '../../components/layout/site-shell';
import { Diagnostic } from './diagnostic';

export const metadata: Metadata = { title: 'Diagnóstico do Turnstile', robots: { index: false, follow: false } };

export default function Page() {
  return <SiteShell compact>
    <h1 className="text-3xl font-bold">Diagnóstico do Turnstile</h1>
    <p>Confirme seu e-mail e valide o desafio. Este teste não consulta veículos.</p>
    <Diagnostic />
  </SiteShell>;
}

import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { NonceProvider } from '../lib/csp-nonce';
import { publicIndexingOrigin } from '../lib/public-indexing';
import { CommercePreferences } from '../features/analytics/commerce-preferences';
import './globals.css';

const indexingOrigin = publicIndexingOrigin();

export const metadata: Metadata = {
  title: { default: 'Placa Car | Consulta veicular pela placa', template: '%s | Placa Car' },
  description: 'Consulte informações do veículo, referências FIPE e opções de relatórios de histórico. Disponibilidade conforme as fontes consultadas.',
  // Deny indexing by default; only explicit public pages override this policy.
  robots: { index: false, follow: false },
  ...(indexingOrigin ? { metadataBase: indexingOrigin } : {}),
  ...(indexingOrigin && process.env.GOOGLE_SITE_VERIFICATION?.trim() ? {
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION.trim() },
  } : {}),
  openGraph: {
    title: 'Placa Car | Consulta veicular',
    description: 'Informações para avaliar um veículo antes da compra.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default async function Layout({ children }: { children: ReactNode }) {
  const nonce = (await headers()).get('x-csp-nonce') ?? undefined;
  return <html lang="pt-BR"><body><NonceProvider nonce={nonce}>
    {children}
    {process.env.FEATURE_POSTHOG_ENABLED === 'true' && <CommercePreferences />}
  </NonceProvider></body></html>;
}

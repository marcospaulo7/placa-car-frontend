import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { publicIndexingOrigin } from '../lib/public-indexing';
import { CommercePreferences } from '../features/analytics/commerce-preferences';
import './globals.css';

const indexing = publicIndexingOrigin() !== null;

export const metadata: Metadata = {
  title: { default: 'Placa Car | Consulta veicular pela placa', template: '%s | Placa Car' },
  description: 'Consulte informações do veículo, referências FIPE e opções de relatórios de histórico. Disponibilidade conforme as fontes consultadas.',
  robots: { index: indexing, follow: indexing },
  openGraph: {
    title: 'Placa Car | Consulta veicular',
    description: 'Informações para avaliar um veículo antes da compra.',
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>
    {children}
    {process.env.FEATURE_POSTHOG_ENABLED === 'true' && <CommercePreferences />}
  </body></html>;
}

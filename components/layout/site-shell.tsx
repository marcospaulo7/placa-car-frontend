import type { ReactNode } from 'react';
import Link from 'next/link';
import { CarFront } from 'lucide-react';

export function SiteShell({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  return (
    <div className="mx-auto min-h-dvh max-w-6xl px-4 sm:px-8">
      <a href="#conteudo" className="sr-only z-10 rounded-lg bg-white px-4 py-3 font-semibold focus:not-sr-only focus:absolute focus:top-2 focus:left-2">
        Ir para o conteúdo
      </a>
      <header className="flex flex-wrap items-center justify-between gap-4 py-5 sm:py-7">
        <Link href="/" className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-900 text-white">
            <CarFront size={20} aria-hidden="true" />
          </span>
          <span>Placa<span className="text-brand-700">Car</span></span>
        </Link>
        <Link href="/report/recover" className="text-sm font-semibold text-brand-700 hover:underline">
          Recuperar relatório
        </Link>
      </header>
      <main id="conteudo" tabIndex={-1} className={compact ? 'mx-auto max-w-3xl space-y-5 pb-12 pt-6 sm:pt-12' : 'space-y-6 pb-12'}>
        {children}
      </main>
    </div>
  );
}

import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from "../../lib/utils";
import { CarFront } from 'lucide-react';

export function SiteShell({ children, compact = false, className }: { children: ReactNode; compact?: boolean; className?: string }) {
  return (
    <div className={cn("mx-auto min-h-dvh max-w-6xl px-4 sm:px-8", className)}>
      <a href="#conteudo" className="sr-only z-10 rounded-lg bg-white px-4 py-3 font-semibold focus:not-sr-only focus:absolute focus:top-2 focus:left-2">
        Ir para o conteúdo
      </a>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-b-2xl bg-brand-900 px-4 py-3 text-white sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2.5 min-h-11 text-xl font-extrabold tracking-tight">
          <span className="grid size-9 place-items-center rounded-lg bg-white/10 text-white">
            <CarFront size={20} aria-hidden="true" />
          </span>
          <span className="uppercase tracking-wide">Placa Car</span>
        </Link>
        <Link href="/minhas-consultas" className="inline-flex min-h-11 items-center text-sm font-semibold text-white hover:underline">
          Minhas consultas
        </Link>
      </header>
      <main id="conteudo" tabIndex={-1} className={compact ? 'mx-auto max-w-3xl space-y-5 pb-12 pt-6 sm:pt-12' : 'space-y-6 pb-12'}>
        {children}
      </main>
    </div>
  );
}

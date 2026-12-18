import type { ReactNode } from 'react';
import Link from 'next/link';
import { cn } from "../../lib/utils";
import { CarFront, ClipboardList } from 'lucide-react';

export function SiteShell({ children, compact = false, className }: { children: ReactNode; compact?: boolean; className?: string }) {
  return (
    <div className={cn("mx-auto min-h-dvh max-w-6xl px-4 sm:px-8", className)}>
      <a href="#conteudo" className="sr-only z-10 rounded-lg bg-white px-4 py-3 font-semibold focus:not-sr-only focus:absolute focus:top-2 focus:left-2">
        Ir para o conteúdo
      </a>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 py-3 text-brand-900 sm:mb-6">
        <Link href="/" className="inline-flex items-center gap-2.5 min-h-11 text-xl font-extrabold tracking-tight">
          <span className="grid size-9 place-items-center rounded-lg bg-brand-900 text-mint">
            <CarFront size={20} aria-hidden="true" />
          </span>
          <span className="font-display uppercase tracking-wide">Placa Car</span>
        </Link>
        <Link href="/minhas-consultas" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold hover:bg-teal-50">
          <ClipboardList size={17} aria-hidden="true" /> Minhas consultas
        </Link>
      </header>
      <main id="conteudo" tabIndex={-1} className={compact ? 'mx-auto max-w-3xl space-y-5 pb-12 pt-6 sm:pt-12' : 'space-y-6 pb-12'}>
        {children}
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 py-6 text-sm text-slate-600">
        <Link href="/" className="font-display font-bold text-brand-900">Placa Car</Link>
        <nav aria-label="Links úteis" className="flex flex-wrap gap-4"><Link href="/minhas-consultas" className="underline underline-offset-4">Minhas consultas</Link><Link href="/ajuda" className="underline underline-offset-4">Ajuda</Link><Link href="/exemplo-relatorio" className="underline underline-offset-4">Relatório de exemplo</Link></nav>
      </footer>
    </div>
  );
}

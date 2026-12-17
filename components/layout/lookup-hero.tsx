import Image from 'next/image';
import { ScanLine } from 'lucide-react';
import type { ReactNode } from 'react';

export function LookupHero({ children, pending = false }: { children: ReactNode; pending?: boolean }) {
  return <section data-pending={pending || undefined} aria-labelledby="home-heading" className="motion-hero grid overflow-hidden rounded-3xl bg-brand-900 text-white shadow-automotive lg:grid-cols-[1fr_0.95fr]">
    <div className="p-5 sm:p-9 lg:p-10">
      <h1 id="home-heading" className="motion-enter font-display max-w-2xl text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl">
        Conheça o passado do veículo antes de comprar.
      </h1>
      <p className="motion-enter [--motion-order:1] mt-4 max-w-lg text-base leading-relaxed text-slate-200">Consulte informações veiculares pela placa e tome decisões com mais segurança.</p>
      <div className="motion-enter [--motion-order:2] mt-6 rounded-2xl border border-white/15 bg-white p-4 text-brand-900 sm:p-5">{children}</div>
    </div>
    <div className="relative aspect-[2/1] min-w-0 bg-graphite lg:aspect-auto overflow-hidden">
      <Image src="/images/vehicle-studio.webp" alt="" fill preload sizes="(min-width: 1024px) 48vw, 100vw" className="motion-vehicle object-cover" />
      <div aria-hidden="true" className="motion-light pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_65%_55%,transparent_20%,#10233799_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-2xl border border-white/25 sm:inset-6">
        <ScanLine size={26} className="absolute right-3 bottom-3 text-mint" />
      </div>
    </div>
  </section>;
}

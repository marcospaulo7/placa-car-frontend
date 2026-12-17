import Image from 'next/image';
import { ScanLine } from 'lucide-react';
import type { ReactNode } from 'react';

export function LookupHero({ children }: { children: ReactNode }) {
  return <section aria-labelledby="home-heading" className="grid overflow-hidden rounded-3xl bg-brand-900 text-white shadow-automotive lg:grid-cols-[1fr_0.95fr]">
    <div className="p-5 sm:p-9 lg:p-10">
      <h1 id="home-heading" className="font-display max-w-2xl text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl">
        Conheça o passado do veículo antes de comprar.
      </h1>
      <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-200">Consulte informações veiculares pela placa e tome decisões com mais segurança.</p>
      <div className="mt-6 rounded-2xl border border-white/15 bg-white p-4 text-brand-900 sm:p-5">{children}</div>
    </div>
    <div className="relative aspect-[2/1] min-w-0 bg-graphite lg:aspect-auto">
      <Image src="/images/vehicle-studio.webp" alt="" fill preload sizes="(min-width: 1024px) 48vw, 100vw" className="object-cover" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-2xl border border-white/25 sm:inset-6">
        <ScanLine size={26} className="absolute right-3 bottom-3 text-mint" />
      </div>
    </div>
  </section>;
}

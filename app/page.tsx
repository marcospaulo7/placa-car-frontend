import Link from 'next/link';
import { ArrowRight, CarFront, ScanLine, FileSearch } from 'lucide-react';
import { SiteShell } from '../components/layout/site-shell';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { exampleVehicle } from '../features/consultations/example-vehicle';

export default function Home() {
  return (
    <SiteShell>
      <section className="landing-hero relative isolate overflow-hidden rounded-3xl bg-brand-900 px-6 py-8 text-white sm:px-10 sm:py-12 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 lg:px-14 lg:py-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-teal-100/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-teal-100">
            <span className="size-1.5 rounded-full bg-teal-300" aria-hidden="true" />
            Consulta pública em preparação
          </p>
          <h1 className="mt-5 max-w-lg text-4xl leading-[1.06] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Conheça o veículo antes de comprar
          </h1>
          <p className="mt-4 max-w-md leading-relaxed text-slate-200 sm:text-lg">
            Veja como os dados da placa ajudam a conferir a identificação de um usado e a interpretar o histórico disponível.
          </p>
          <Button asChild className="mt-6 min-h-12 w-full bg-teal-200 text-brand-900 hover:bg-teal-100 sm:w-auto">
            <Link href="/demo">Explorar demonstração <ArrowRight size={18} aria-hidden="true" /></Link>
          </Button>
        </div>

        <figure className="mt-8 rounded-2xl border border-white/20 bg-[#102738] p-4 shadow-xl sm:p-6 lg:mt-0 lg:rotate-2">
          <figcaption className="flex items-center gap-2 text-sm font-semibold text-teal-100">
            <ScanLine size={18} aria-hidden="true" /> Identificação com dados fictícios
          </figcaption>
          <div aria-hidden="true" className="relative mt-4 flex min-h-24 items-center justify-center overflow-hidden rounded-xl border border-teal-200/35 bg-[#153747] px-3 py-5 sm:min-h-36">
            <span className="absolute inset-x-0 top-1/2 h-px bg-teal-300/40" />
            <span className="z-10 overflow-hidden rounded-md border border-white/45 bg-slate-50 text-brand-900 shadow-lg">
              <span className="block bg-[#234978] py-1 text-center text-[0.625rem] font-semibold tracking-[0.25em] text-white">BRASIL</span>
              <span className="block px-3 py-1 font-mono text-3xl font-bold tracking-[0.14em] sm:px-6 sm:text-5xl">EXEMPLO</span>
            </span>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <CarFront size={21} className="shrink-0 text-teal-200" aria-hidden="true" />
            <p className="font-semibold">
              {exampleVehicle.make} {exampleVehicle.model}
              <span className="block text-sm font-normal text-slate-200">Ano {exampleVehicle.year}</span>
            </p>
          </div>
        </figure>
      </section>

      <section aria-labelledby="demo-options" className="space-y-4 pt-2">
        <h2 id="demo-options" className="text-2xl font-bold tracking-tight">O que você encontra na demonstração</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold"><CarFront size={18} className="text-brand-700" aria-hidden="true" /> Identificação do veículo</h3>
            <p className="text-sm leading-relaxed text-slate-600">Marca, modelo e ano, com exemplos de ficha técnica e referências de preço.</p>
            <Link href="/demo#consulta" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
              Ver consulta de exemplo <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </Card>
          <Card className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold"><FileSearch size={18} className="text-brand-700" aria-hidden="true" /> Histórico veicular</h3>
            <p className="text-sm leading-relaxed text-slate-600">Exemplos de registros encontrados, buscas sem ocorrências na fonte e dados indisponíveis.</p>
            <Link href="/demo#relatorio" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
              Ver relatório de exemplo <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </Card>
        </div>
      </section>
    </SiteShell>
  );
}

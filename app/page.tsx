import Link from 'next/link';
import { ArrowRight, CarFront, FileSearch, Gauge } from 'lucide-react';
import { SiteShell } from '../components/layout/site-shell';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { VehiclePlate } from '../components/ui/vehicle-plate';
import { GuestOrderForm } from '../features/consultations/guest-orders';
import { exampleVehicle } from '../features/consultations/example-vehicle';

const plans = [
  { name: 'Consulta básica', icon: CarFront, text: 'Confira placa, marca, modelo e ano-modelo.' },
  { name: 'Procedência', icon: FileSearch, text: 'Veja indícios de leilão, sinistro, roubo ou furto e restrições, conforme a cobertura.' },
  { name: 'Completo', icon: Gauge, text: 'Acesse os complementos disponíveis para a versão, como ficha técnica e histórico FIPE.' },
];

export default function Home() {
  return (
    <SiteShell>
      <section className="landing-hero relative isolate overflow-hidden rounded-2xl bg-brand-900 px-5 py-8 text-white sm:px-10 sm:py-12 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12">
        <div className="space-y-5">
          <h1 className="max-w-lg text-4xl leading-[1.03] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Vai comprar um usado? Comece pela placa.
          </h1>
          <p className="max-w-md leading-relaxed text-slate-200">Confira os dados do veículo e veja que histórico pode consultar antes de fechar negócio.</p>
          <div className="[&>p]:text-white">
            <GuestOrderForm fallback={
              <Button asChild className="min-h-12 w-full bg-amber-400 text-brand-900 hover:bg-amber-300 sm:w-auto">
                <Link href="/consulta">Consultar placa <ArrowRight size={18} aria-hidden="true" /></Link>
              </Button>
            } />
          </div>
          <Link href="/demo/consulta" className="inline-flex min-h-11 items-center gap-2 font-semibold text-white underline-offset-4 hover:underline">
            Experimentar com dados fictícios <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <figure className="mt-8 space-y-4 rounded-2xl border border-white/20 bg-white p-5 text-brand-900 lg:mt-0">
          <figcaption className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold">Exemplo de relatório</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Dados fictícios</span>
          </figcaption>
          <VehiclePlate plate={exampleVehicle.plate} />
          <p className="font-semibold">{exampleVehicle.make} {exampleVehicle.model} · {exampleVehicle.year}</p>
          <dl className="divide-y divide-slate-200 border-y border-slate-200 text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-2"><dt>Leilão</dt><dd className="rounded-md bg-amber-100 px-2 py-0.5 text-amber-950">Registro encontrado</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-2"><dt>Sinistro</dt><dd className="rounded-md bg-teal-100 px-2 py-0.5 text-teal-950">Nenhum registro encontrado na fonte</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-2"><dt>Restrições</dt><dd className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">Informação indisponível</dd></div>
          </dl>
          <Link href="/demo#relatorio" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
            Ver relatório de exemplo <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </figure>
      </section>
      <section aria-labelledby="offers" className="space-y-4">
        <h2 id="offers" className="text-2xl font-bold tracking-tight">O que você pode descobrir</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {plans.map(({ name, icon: Icon, text }) => <Card key={name} className="space-y-2">
            <h3 className="flex items-center gap-2 font-bold"><Icon size={18} className="text-brand-700" aria-hidden="true" />{name}</h3>
            <p className="text-sm leading-relaxed text-slate-600">{text}</p>
          </Card>)}
        </div>
        <p className="text-sm text-slate-600">No novo checkout, você paga pelo Mercado Pago e acompanha o pedido com um código, sem conta e sem e-mail.</p>
      </section>
    </SiteShell>
  );
}

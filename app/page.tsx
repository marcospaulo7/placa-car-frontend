import Link from 'next/link';
import { Check, Minus, TriangleAlert } from 'lucide-react';
import { SiteShell } from '../components/layout/site-shell';
import { Card } from '../components/ui/card';
import { GuestOrderForm } from '../features/consultations/guest-orders';
import { OwnerLookupForm } from '../features/consultations/owner-lookup-form';
import { money } from '../features/consultations/vehicle-summary';

const offers = [
  { code: 'basic', name: 'Consulta básica', text: 'Placa, marca, modelo e ano-modelo.' },
  { code: 'provenance', name: 'Procedência', text: 'Leilão, sinistro, roubo ou furto e restrições, conforme a cobertura. O valor pago pela Básica pode ser abatido.' },
  { code: 'complete', name: 'Completo', text: 'Procedência mais ficha técnica e histórico FIPE quando disponíveis para a versão.' },
];

const example = [
  { label: 'Leilão', status: 'Nenhum registro encontrado na fonte consultada', icon: Check, color: 'bg-teal-50 text-teal-950' },
  { label: 'Sinistro', status: 'Registro encontrado', icon: TriangleAlert, color: 'bg-amber-100 text-amber-950' },
  { label: 'Restrições', status: 'Informação indisponível', icon: Minus, color: 'bg-slate-100 text-slate-700' },
];

async function catalog(): Promise<{ code: string; priceCents: number; active: boolean }[]> {
  const base = process.env.SERVICE_URL;
  if (!base) return [];
  try {
    const response = await fetch(new URL('/api/v1/products', base), {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data.products) ? data.products : [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const products = await catalog();
  return (
    <SiteShell className="max-w-[56rem]">
      <section className="space-y-5">
        <h1 className="max-w-3xl text-4xl leading-[1.04] font-extrabold tracking-tight text-balance sm:text-5xl">
          Vai comprar um usado? Comece pela placa.
        </h1>
        <p className="text-base leading-relaxed sm:text-lg">Veja o que dá para descobrir, quanto custa e como você recebe, antes de pagar.</p>
        <GuestOrderForm inline fallback={<OwnerLookupForm publicLookup inline />} />
        <Link href="/demo/consulta" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline underline-offset-2 sm:text-base">
          Ver demonstração gratuita · dados fictícios
        </Link>
      </section>

      <figure aria-labelledby="report-example" className="space-y-3 rounded-2xl bg-brand-900 p-4 text-white sm:p-6">
        <figcaption id="report-example" className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold">Exemplo de resultado</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">Demonstração</span>
        </figcaption>
        <div className="space-y-2 rounded-xl bg-white p-4 text-brand-900">
          <p className="font-bold">Fiat Argo · ABC1D23 · 2021</p>
          <dl className="space-y-2">
            {example.map(({ label, status, icon: Icon, color }) => (
              <div key={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <dt>{label}</dt>
                <dd className={'inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:text-sm ' + color}>
                  <Icon size={14} className="shrink-0" aria-hidden="true" />{status}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </figure>

      <section aria-label="Opções de consulta" className="space-y-4 pt-3">
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {offers.map(({ code, name, text }) => {
            const plan = products.find(product => product.code === code);
            return <Card key={name} className="space-y-1 p-4">
              <h2 className="font-bold">{name}{plan && <> · {money(plan.priceCents)}</>}</h2>
              <p className="text-sm leading-snug text-slate-600">{text}</p>
              {plan && !plan.active && <p className="pt-1 text-xs font-semibold text-slate-600">Em breve</p>}
            </Card>;
          })}
        </div>
        <Card className="border-slate-200 bg-[#e7eef4] p-4">
          <h2 className="font-bold">Sem conta, sem e-mail</h2>
          <p className="text-sm text-slate-600">No fluxo pago, guarde o código de recuperação e acompanhe a consulta pelo celular.</p>
        </Card>
      </section>
    </SiteShell>
  );
}

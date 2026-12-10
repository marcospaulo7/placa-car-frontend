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
      </section>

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
          <h2 className="font-bold">Acompanhe em Minhas consultas</h2>
          <p className="text-sm text-slate-600">Veja o andamento e abra o resultado da consulta. Pedidos anteriores podem ser abertos pelo código de recuperação.</p>
        </Card>
      </section>
    </SiteShell>
  );
}

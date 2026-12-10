import type { Ref } from 'react';
import { BadgeDollarSign, CarFront, Gauge, TrendingUp } from 'lucide-react';
import { Card } from '../../components/ui/card';

type Market = { status: 'unavailable' } | {
  status: 'available';
  sampleSize: number;
  medianCents: number;
  minCents?: number;
  maxCents?: number;
  differencePercent?: number;
};

export type Vehicle = {
  plate: string;
  make: string;
  model: string;
  year: number;
  market?: Market;
  fipe?: { month: string; priceCents: number }[];
  fipeReference?: { priceCents: number; source: 'credpro' };
  technical?: Record<string, string>;
};

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const percent = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1, style: 'percent' });

export const money = (cents: number) => currency.format(cents / 100);

export function VehicleSummary({ vehicle, headingRef, scope = 'full' }: {
  vehicle: Vehicle;
  headingRef?: Ref<HTMLHeadingElement>;
  scope?: 'full' | 'identity' | 'report';
}) {
  if (scope === 'identity') {
    return (
      <Card aria-labelledby="vehicle-heading" className="space-y-5 border-teal-200">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-brand-700">
            <CarFront size={22} aria-hidden="true" />
          </span>
          <h2 id="vehicle-heading" ref={headingRef} tabIndex={-1} className="scroll-mt-4 text-2xl font-bold tracking-tight">
            Veículo identificado
          </h2>
        </div>
        <dl className="grid grid-cols-2 gap-4 border-y border-slate-200 py-4 sm:grid-cols-4">
          <div className="min-w-0">
            <dt className="text-sm text-slate-600">Placa</dt>
            <dd className="font-mono font-semibold tracking-wide">{vehicle.plate || 'Indisponível'}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-sm text-slate-600">Marca</dt>
            <dd className="font-semibold wrap-break-word">{vehicle.make || 'Indisponível'}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-sm text-slate-600">Modelo</dt>
            <dd className="font-semibold wrap-break-word">{vehicle.model || 'Indisponível'}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-sm text-slate-600">Ano</dt>
            <dd className="font-semibold">{vehicle.year > 0 ? vehicle.year : 'Indisponível'}</dd>
          </div>
        </dl>
        <p className="text-sm text-slate-600">
          {vehicle.fipeReference ? (
            <>Referência FIPE informada pela CredPro: <strong>{money(vehicle.fipeReference.priceCents)}</strong>. A fonte não informou o mês.</>
          ) : 'Esta consulta mostra apenas a identificação do veículo.'}
        </p>
      </Card>
    );
  }

  const technical = Object.entries(vehicle.technical ?? {});
  const market = vehicle.market;

  return (
    <section aria-labelledby="vehicle-heading" className="space-y-4">
      <Card className="flex items-center gap-4">
        <CarFront className="shrink-0 text-brand-700" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm text-slate-600">{vehicle.plate}</p>
          <h2 id="vehicle-heading" ref={headingRef} tabIndex={-1} className="scroll-mt-4 text-2xl font-bold tracking-tight">
            {vehicle.make} {vehicle.model} {vehicle.year}
          </h2>
        </div>
      </Card>
      <div className={scope === 'report' ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-4 lg:grid-cols-3'}>
        <Card className="space-y-3">
          <h3 className="flex items-center gap-2 font-bold">
            <BadgeDollarSign size={18} className="text-brand-700" aria-hidden="true" /> Referências FIPE
          </h3>
          {vehicle.fipe?.length ? (
            <dl className="space-y-2">
              {vehicle.fipe.map(({ month, priceCents }) => (
                <div key={month} className="flex flex-wrap justify-between gap-x-3 text-sm">
                  <dt className="text-slate-600">{month}</dt>
                  <dd className="font-semibold tabular-nums">{money(priceCents)}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="text-sm text-slate-600">Referência indisponível para este veículo.</p>}
        </Card>
        {scope === 'full' && (
          <Card className="space-y-3">
            <h3 className="flex items-center gap-2 font-bold">
              <TrendingUp size={18} className="text-brand-700" aria-hidden="true" /> Preços anunciados
            </h3>
            {market?.status === 'available' && Number.isSafeInteger(market.sampleSize) && market.sampleSize >= 5 ? (
              <>
                <p className="text-xl font-bold tabular-nums">{money(market.medianCents)}</p>
                <p className="text-sm text-slate-600">Mediana de {market.sampleSize} anúncios comparáveis</p>
                {typeof market.minCents === 'number' && typeof market.maxCents === 'number' && (
                  <p className="text-sm">Faixa de {money(market.minCents)} a {money(market.maxCents)}</p>
                )}
                {typeof market.differencePercent === 'number' && (
                  <p className="text-sm">Diferença em relação à FIPE de {percent.format(market.differencePercent / 100)}</p>
                )}
                <p className="text-xs text-slate-600">Valores dos anúncios. Os preços de venda podem variar.</p>
              </>
            ) : <p className="text-sm text-slate-600">Comparação de anúncios indisponível.</p>}
          </Card>
        )}
        <Card className="space-y-3">
          <h3 className="flex items-center gap-2 font-bold">
            <Gauge size={18} className="text-brand-700" aria-hidden="true" /> Ficha técnica
          </h3>
          {technical.length ? (
            <dl className="space-y-2">
              {technical.map(([field, value]) => (
                <div key={field} className="flex flex-wrap justify-between gap-x-3 text-sm">
                  <dt className="text-slate-600">{field}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          ) : <p className="text-sm text-slate-600">Ficha técnica indisponível.</p>}
        </Card>
      </div>
    </section>
  );
}

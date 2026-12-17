'use client';

import { BadgeCheck, CarFront, BellRing, CalendarDays, CircleDollarSign, ClipboardList, Clock3, Fuel, Gavel, Gauge, LockKeyhole, Settings, ShieldAlert, TrendingUp, Wrench, Zap } from 'lucide-react';
import type { Ref } from 'react';
import { VehiclePlate } from '../../components/ui/vehicle-plate';
import { paidPlans } from './commercial-coverage';

const sections = [
  { id: 'dados_tecnicos', title: 'Dados técnicos', icon: Gauge, plan: paidPlans[0], fields: [
    ['specifications', ClipboardList, 'Ficha técnica', 'Confira as especificações da versão.'],
    ['engine', Wrench, 'Motorização', 'Conheça o motor e sua configuração.'],
    ['performance', Zap, 'Potência e desempenho', 'Compare as medidas de desempenho disponíveis.'],
    ['fuel', Fuel, 'Combustível', 'Confira o tipo de combustível.'],
    ['transmission', Settings, 'Transmissão', 'Identifique o tipo de câmbio.'],
    ['equipment', ClipboardList, 'Equipamentos de série', 'Veja os itens associados à versão.'],
  ] },
  { id: 'fipe', title: 'Preço e valorização', icon: TrendingUp, plan: paidPlans[0], fields: [
    ['fipe_current', CircleDollarSign, 'Referência FIPE atual', 'Confira o valor de mercado de referência.'],
    ['fipe_history', CalendarDays, 'Histórico de preços FIPE', 'Acompanhe a evolução da referência ao longo do tempo.'],
  ] },
  { id: 'procedencia', title: 'Histórico e procedência', icon: Clock3, plan: paidPlans[1], fields: [
    ['auction', Gavel, 'Histórico de leilão', 'Consulte passagens por leilão nas fontes disponíveis.'],
    ['accident', ShieldAlert, 'Registros de sinistro', 'Consulte ocorrências nas fontes disponíveis.'],
    ['theft', ShieldAlert, 'Roubo e furto', 'Consulte registros cobertos pelas fontes.'],
    ['recall', BellRing, 'Recall', 'Consulte campanhas de recall aplicáveis.'],
    ['lien', CircleDollarSign, 'Gravame', 'Veja registros de vínculo financeiro quando cobertos.'],
  ] },
] as const;

export type ReportInterest = {
  category: typeof sections[number]['id'];
  field: typeof sections[number]['fields'][number][0];
  plan: typeof paidPlans[number]['code'];
};
export type ReportAttribution = { first: ReportInterest; last: ReportInterest };

export function VehicleIdentityCard({ vehicle, heading }: {
  vehicle: { plate: string; make: string; model: string; year?: number; modelYear?: number };
  heading: Ref<HTMLHeadingElement>;
}) {
  const year = vehicle.modelYear ?? vehicle.year;
  return <section className="motion-stagger grid items-center gap-5 overflow-hidden rounded-3xl bg-brand-900 p-5 text-white shadow-automotive sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] sm:p-7">
    <div className="motion-stagger min-w-0">
      <p className="flex items-center gap-2 text-sm font-semibold text-mint"><BadgeCheck size={18} aria-hidden="true" /> Veículo identificado</p>
      <p className="mt-4 text-sm font-semibold uppercase tracking-wider text-slate-200">{vehicle.make}</p>
      <h2 ref={heading} tabIndex={-1} className="font-display wrap-break-word text-3xl font-bold leading-tight sm:text-4xl">{vehicle.model}</h2>
      {year && <p className="mt-2 text-sm text-slate-200">Ano-modelo <strong className="text-white">{year}</strong></p>}
    </div>
    <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-3">
      <CarFront size={28} aria-hidden="true" className="shrink-0 text-mint" />
      <VehiclePlate plate={vehicle.plate} />
    </div>
  </section>;
}

export function VehicleReportPreview({ onInterest }: { onInterest?: (interest: ReportInterest) => void }) {
  return <section aria-labelledby="report-preview-heading" className="space-y-4">
    <header>
      <h2 id="report-preview-heading" className="font-display text-3xl font-bold tracking-tight">Descubra mais sobre este veículo</h2>
      <p className="mt-1 text-sm text-slate-600">Cada plano reúne várias informações. A disponibilidade dos dados varia conforme a versão e a cobertura das fontes.</p>
    </header>
    {sections.map(({ id, title, icon: Icon, plan, fields }) => <section key={id} aria-labelledby={'preview-' + id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <h3 id={'preview-' + id} className="flex items-center gap-2 bg-slate-50 px-4 py-3 font-bold"><Icon size={19} aria-hidden="true" />{title}</h3>
      <ul className="motion-stagger grid gap-3 border-t border-slate-200 p-3 md:grid-cols-2">
        {fields.map(([field, FieldIcon, name, description]) => <li key={field} className="motion-card grid min-w-0 grid-cols-[auto_minmax(0,1fr)] grid-rows-[1fr_auto_auto] items-start gap-x-3 gap-y-2 rounded-xl border border-slate-200 p-3 sm:p-4">
          <FieldIcon size={18} aria-hidden="true" className="motion-icon mt-0.5 text-brand-900" />
          <div className="min-w-0">
            <p className="font-semibold">{name} <span className="sr-only">bloqueado</span></p>
            <p className="text-sm text-slate-600">{description}</p>
          </div>
          <a href={'#' + plan.headingId} aria-label={'Desbloquear ' + name + ' com ' + plan.name}
            className="motion-action col-start-2 inline-flex min-h-11 w-fit items-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-brand-900 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-brand-700"
            onClick={event => {
              const target = document.getElementById(plan.headingId);
              if (!target) return;
              event.preventDefault();
              onInterest?.({ category: id, field, plan: plan.code });
              target.focus({ preventScroll: true });
              target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
            }}><LockKeyhole size={14} aria-hidden="true" className="mr-1.5" />Desbloquear <span className="sr-only">com {plan.name}</span></a>
          <p className="col-start-2 text-xs text-slate-600">{plan.name}</p>
        </li>)}
      </ul>
    </section>)}
  </section>;
}

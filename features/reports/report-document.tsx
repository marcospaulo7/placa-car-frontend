'use client';

import { trackCommerceEvent } from '../../lib/analytics/commerce';
import { useId, useRef, type ReactNode } from 'react';
import { Printer } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { VehiclePlate } from '../../components/ui/vehicle-plate';
import { Card } from '../../components/ui/card';
import { money, VehicleSummary, type Vehicle } from '../consultations/vehicle-summary';
import { ReportEvidence, type ReportEvidenceData } from './report-evidence';

type VehicleIdentity = Pick<Vehicle, 'plate' | 'make' | 'model' | 'year'> & {
  manufactureYear?: number;
  source?: 'placadata' | 'credpro';
  consultedAt?: string;
};

export type ReportData = ReportEvidenceData & {
  plan?: 'technical' | 'full';
  provenance?: Partial<Record<'auction'|'accident'|'theft'|'recall'|'lien'|'judicialRestriction'|'administrativeRestriction','found'|'not_found'|'unavailable'>>;
  technical?: Record<string, string>;
  vehicleIdentity?: VehicleIdentity;
  vehicleDetails?: Vehicle;
  color?: string;
  fuel?: string;
  chassis?: string;
  fipe?: { month: string; priceCents: number }[];
};

const sourceNames = { placadata: 'Placadata', credpro: 'CredPro' };
const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Sao_Paulo' });

function monthKey(value: string) {
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return value;
  if (/^(0[1-9]|1[0-2])\/\d{4}$/.test(value)) return value.slice(3) + '-' + value.slice(0, 2);
  return '';
}

const technicalLabels = {
  potencia: 'Potência',
  cilindrada: 'Cilindrada',
  combustivel: 'Combustível',
  cambio: 'Câmbio',
  transmissao: 'Transmissão',
  consumo: 'Consumo',
  torque: 'Torque',
  potenciaMaxima: 'Potência máxima',
  torqueMaximo: 'Torque máximo',
};

function CommercialReportDetails({ report, technical }: { report: ReportData; technical: boolean }) {
  const details = [
    ['Cor', report.color ?? 'Indisponível na fonte'],
    ['Combustível', report.fuel ?? 'Indisponível na fonte'],
    ['Chassi', technical ? undefined : report.chassis],
  ].filter(([, value]) => typeof value === 'string' && value.trim());
  const specifications = technical ? Object.entries(technicalLabels).flatMap(([key, label]) => {
    const value = report.technical?.[key];
    return typeof value === 'string' && value.trim() ? [{ label, value }] : [];
  }) : [];
  const values = (report.fipe ?? [])
    .flatMap(row => {
      const month = monthKey(row.month);
      return month && Number.isSafeInteger(row.priceCents) && row.priceCents > 0
        ? [{ month, priceCents: row.priceCents }] : [];
    })
    .sort((left, right) => right.month.localeCompare(left.month));

  return <>
    <Card className="space-y-3">
      <h3 className="font-bold">Dados complementares</h3>
      <dl className="grid gap-3 sm:grid-cols-3">
        {details.map(([label, value]) => <div key={label} className="min-w-0">
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="font-semibold wrap-break-word">{value}</dd>
        </div>)}
      </dl>
    </Card>
    {technical && <Card className="space-y-3">
      <h3 className="font-bold">Ficha técnica</h3>
      {specifications.length ? <dl className="grid gap-3 sm:grid-cols-2">
        {specifications.map(({ label, value }) => <div key={label} className="min-w-0">
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="font-semibold wrap-break-word">{value}</dd>
        </div>)}
      </dl> : <p className="text-sm text-slate-600">Ficha técnica indisponível na fonte.</p>}
    </Card>}
    <Card className="space-y-3">
      <h3 className="font-bold">Referências FIPE</h3>
      {values.length ? <>
        <p className="text-sm text-slate-600">Referência mais recente disponível · {values[0].month}</p>
        <p className="text-xl font-bold">{money(values[0].priceCents)}</p>
        {values.length > 1 && <dl className="space-y-2 border-t border-slate-200 pt-3">
          {values.slice(1).map((row, index) => <div key={row.month + '-' + index} className="flex flex-wrap justify-between gap-x-3 text-sm">
            <dt className="text-slate-600">{row.month}</dt>
            <dd className="font-semibold">{money(row.priceCents)}</dd>
          </div>)}
        </dl>}
      </> : <p className="text-sm text-slate-600">Referência indisponível para este veículo.</p>}
    </Card>
  </>;
}

export function ReportDocument({ id, title, heading: Heading = 'h2', report, details, evidence = true, commercialV1, children }: {
  id?: string;
  title: string;
  heading?: 'h1' | 'h2' | 'h3';
  report: ReportData;
  details?: boolean;
  evidence?: boolean;
  commercialV1?: boolean;
  children?: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const headingId = useId();
  const { vehicleIdentity, vehicleDetails } = report;
  const technical = report.plan === 'technical';
  const full=report.plan==='full';
  const vehicle = vehicleIdentity ?? vehicleDetails;
  const source = vehicleIdentity?.source;
  const date = vehicleIdentity?.consultedAt;
  const timestamp = date ? Date.parse(date) : NaN;

  function printReport() {
    const document = section.current;
    if (!document) return;
    document.setAttribute('data-print-selected', '');
    window.addEventListener('afterprint', () => document.removeAttribute('data-print-selected'), { once: true });
    trackCommerceEvent('report_downloaded');
    window.print();
  }

  return (
    <section ref={section} id={id} aria-labelledby={headingId} className="scroll-mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-brand-700">Placa Car</p>
          <Heading id={headingId} className="text-2xl font-bold tracking-tight">{title}</Heading>
        </div>
        <div data-print-hide>
          <Button type="button" variant="secondary" onClick={printReport}>
            <Printer size={16} aria-hidden="true" /> Imprimir ou salvar PDF
          </Button>
        </div>
      </div>
      {children}
      {vehicle ? (
        <Card className="space-y-2">
          <p className="text-sm font-semibold">Identificação do veículo</p>
          <p className="font-semibold">{vehicle.make} {vehicle.model}</p>
          <VehiclePlate plate={vehicle.plate} />
          <p className="text-sm">Ano-modelo {vehicle.year}</p>
          {vehicleIdentity?.manufactureYear && <p className="text-sm">Ano de fabricação {vehicleIdentity.manufactureYear}</p>}
          {source && <p className="text-sm text-slate-600">Fonte da identificação: {sourceNames[source]}</p>}
          {date && Number.isFinite(timestamp) && (
            <p className="text-sm text-slate-600">Consulta iniciada em <time dateTime={date}>{dateFormat.format(timestamp)}</time></p>
          )}
        </Card>
      ) : <Card><p>Identificação indisponível para este relatório.</p></Card>}
      {technical || full || commercialV1 ? <CommercialReportDetails report={report} technical={technical || full} /> : details && vehicleDetails && <VehicleSummary vehicle={vehicleDetails} scope="report" />}
      {evidence && !technical && <ReportEvidence heading={Heading === 'h3' ? 'h4' : Heading === 'h2' ? 'h3' : 'h2'} report={report} commercialV1={commercialV1} full={full} />}
    </section>
  );
}

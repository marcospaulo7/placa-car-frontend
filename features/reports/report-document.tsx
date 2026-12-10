'use client';

import { useId, useRef, type ReactNode } from 'react';
import { Printer } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { VehiclePlate } from '../../components/ui/vehicle-plate';
import { Card } from '../../components/ui/card';
import { VehicleSummary, type Vehicle } from '../consultations/vehicle-summary';
import { ReportEvidence, type ReportEvidenceData } from './report-evidence';

type VehicleIdentity = Pick<Vehicle, 'plate' | 'make' | 'model' | 'year'> & {
  source?: 'placadata' | 'credpro';
  consultedAt?: string;
};

export type ReportData = ReportEvidenceData & {
  vehicleIdentity?: VehicleIdentity;
  vehicleDetails?: Vehicle;
};

const sourceNames = { placadata: 'Placadata', credpro: 'CredPro' };
const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Sao_Paulo' });

export function ReportDocument({ id, title, heading: Heading = 'h2', report, demo, details, evidence = true, children }: {
  id?: string;
  title: string;
  heading?: 'h1' | 'h2' | 'h3';
  report: ReportData;
  demo?: boolean;
  details?: boolean;
  evidence?: boolean;
  children?: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const headingId = useId();
  const { vehicleIdentity, vehicleDetails } = report;
  const vehicle = vehicleIdentity ?? vehicleDetails;
  const source = vehicleIdentity?.source;
  const date = vehicleIdentity?.consultedAt;
  const timestamp = date ? Date.parse(date) : NaN;

  function printReport() {
    const document = section.current;
    if (!document) return;
    document.setAttribute('data-print-selected', '');
    window.addEventListener('afterprint', () => document.removeAttribute('data-print-selected'), { once: true });
    window.print();
  }

  return (
    <section ref={section} id={id} aria-labelledby={headingId} className="scroll-mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-brand-700">{demo ? 'Placa Car · Dados fictícios' : 'Placa Car'}</p>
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
          {source && <p className="text-sm text-slate-600">Fonte da identificação: {sourceNames[source]}</p>}
          {date && Number.isFinite(timestamp) && (
            <p className="text-sm text-slate-600">Consulta iniciada em <time dateTime={date}>{dateFormat.format(timestamp)}</time></p>
          )}
        </Card>
      ) : <Card><p>Identificação indisponível para este relatório.</p></Card>}
      {details && vehicleDetails && <VehicleSummary vehicle={vehicleDetails} scope="report" />}
      {evidence && <ReportEvidence heading={Heading === 'h3' ? 'h4' : Heading === 'h2' ? 'h3' : 'h2'} report={report} />}
    </section>
  );
}

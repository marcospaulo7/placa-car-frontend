import { SiteShell } from '../../components/layout/site-shell';
import { Button } from '../../components/ui/button';
import { VehicleSummary, type Vehicle } from '../../features/consultations/vehicle-summary';
import { ReportEvidence } from '../../features/reports/report-evidence';

const example: Vehicle = {
  plate: 'Placa ilustrativa',
  make: 'Marca Exemplo',
  model: 'Compacto',
  year: 2020,
  fipe: [
    { month: 'Dezembro de 2026', priceCents: 6_400_000 },
    { month: 'Novembro de 2026', priceCents: 6_360_000 },
  ],
  market: {
    status: 'available',
    sampleSize: 5,
    medianCents: 6_250_000,
    minCents: 5_990_000,
    maxCents: 6_490_000,
    differencePercent: -2.34375,
  },
  technical: { Carroceria: 'Hatch', Câmbio: 'Manual', Combustível: 'Flex' },
};

export default function DemoPage() {
  return (
    <SiteShell>
      <section className="rounded-3xl bg-brand-900 px-6 py-10 text-white sm:px-12">
        <h1 className="text-4xl font-bold tracking-tight">Demonstração do Placa Car</h1>
        <p className="mt-4 max-w-xl text-slate-200">
          Explore uma consulta e um relatório com dados fictícios. Você pode navegar sem informar placa, enviar e-mail ou realizar pagamento.
        </p>
        <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
          <Button asChild><a href="#consulta">Ver consulta de exemplo</a></Button>
          <Button asChild variant="secondary"><a href="#relatorio">Ver relatório de exemplo</a></Button>
        </div>
      </section>
      <div id="consulta" className="scroll-mt-4 space-y-3">
        <p className="text-sm font-semibold text-brand-700">Consulta com valores ilustrativos</p>
        <VehicleSummary vehicle={example} />
      </div>
      <section id="relatorio" aria-labelledby="example-report-heading" className="scroll-mt-4 space-y-4">
        <h2 id="example-report-heading" className="text-2xl font-bold tracking-tight">Relatório de exemplo</h2>
        <p className="text-slate-600">Os estados abaixo ilustram como o relatório apresenta registros e lacunas de cobertura.</p>
        <ReportEvidence heading="h3" report={{
          auction: { status: 'found', details: { occurrenceCount: 1 } },
          accident: { status: 'not_found' },
          theft: { status: 'unavailable' },
          restrictions: { status: 'unavailable' },
        }} />
      </section>
    </SiteShell>
  );
}

import { DemoJourney } from '../../features/reports/demo-journey';
import { SiteShell } from '../../components/layout/site-shell';
import { Button } from '../../components/ui/button';
import { VehicleSummary } from '../../features/consultations/vehicle-summary';
import { exampleVehicle } from '../../features/consultations/example-vehicle';
import { ReportDocument } from '../../features/reports/report-document';

export default function DemoPage() {
  return (
    <SiteShell>
      <section className="rounded-3xl bg-brand-900 px-6 py-10 text-white sm:px-12">
        <h1 className="text-4xl font-bold tracking-tight">Demonstração do Placa Car</h1>
        <p className="mt-4 max-w-xl text-slate-200">
          Explore uma consulta e um relatório com dados fictícios. Você pode navegar sem informar placa, enviar e-mail ou realizar pagamento.
        </p>
        <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
          <Button asChild><a href="/demo/consulta">Ver a nova consulta</a></Button>
          <Button asChild variant="secondary"><a href="#fluxo">Experimentar o fluxo completo</a></Button>
          <Button asChild variant="secondary"><a href="#relatorio">Ver relatório de exemplo</a></Button>
        </div>
      </section>
      <DemoJourney />
      <div id="consulta" className="scroll-mt-4 space-y-3">
        <p className="text-sm font-semibold text-brand-700">Consulta com valores ilustrativos</p>
        <VehicleSummary vehicle={exampleVehicle} />
      </div>
      <ReportDocument id="relatorio" title="Relatório de exemplo" demo report={{
        vehicleIdentity: exampleVehicle,
        auction: { status: 'found', details: { occurrenceCount: 1 } },
        accident: { status: 'not_found' },
        theft: { status: 'unavailable' },
        restrictions: { status: 'unavailable' },
      }}>
        <p className="text-slate-600">Os estados abaixo ilustram como o relatório apresenta registros e lacunas de cobertura.</p>
      </ReportDocument>
    </SiteShell>
  );
}

import { Card } from '../../components/ui/card';

type Evidence = { status?: string; source?: string; details?: { occurrenceCount?: number } };
export type Report = Partial<Record<'auction' | 'accident' | 'theft' | 'restrictions', Evidence>>;
const sections = [
  ['auction', 'Leilão'], ['accident', 'Sinistro'], ['theft', 'Roubo ou furto'], ['restrictions', 'Restrições'],
] as const;

function evidenceLabel(status?: string) {
  if (status === 'found') return 'Registro encontrado';
  if (status === 'not_found') return 'Nenhum registro encontrado na fonte consultada';
  return 'Informação indisponível';
}

export function ReportEvidence({ report, heading: Heading = 'h2' }: { report: Report; heading?: 'h2' | 'h3' }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {sections.map(([key, label]) => {
        const item = report[key];
        return (
          <Card key={key} className="space-y-2">
            <Heading className="text-lg font-bold">{label}</Heading>
            <p className="font-semibold">{evidenceLabel(item?.status)}</p>
            {typeof item?.details?.occurrenceCount === 'number' && <p className="text-sm">Ocorrências encontradas · {item.details.occurrenceCount}</p>}
            {item?.source && <p className="text-sm text-slate-600">Fonte consultada · {item.source}</p>}
          </Card>
        );
      })}
    </div>
  );
}

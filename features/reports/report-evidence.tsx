import { AlertCircle, CircleCheck, CircleHelp } from 'lucide-react';
import { Card } from '../../components/ui/card';

type FullCategory = 'auction'|'accident'|'theft'|'recall'|'lien'|'judicialRestriction'|'administrativeRestriction';
const fullSections:readonly [FullCategory,string][]=[['auction','Leilão'],['accident','Sinistro'],['theft','Roubo ou furto'],['recall','Recall'],['lien','Gravame'],['judicialRestriction','Restrição judicial'],['administrativeRestriction','Restrição administrativa']];
type Evidence = { status?: string; source?: string; details?: { occurrenceCount?: number } };
const sections = [
  ['auction', 'Leilão'], ['accident', 'Sinistro'], ['theft', 'Roubo ou furto'], ['restrictions', 'Restrições'],
] as const;

export type ReportEvidenceData = Partial<Record<(typeof sections)[number][0] | FullCategory, Evidence>> & {provenance?:Partial<Record<FullCategory,'found'|'not_found'|'unavailable'>>};
type EvidenceStatus = 'found' | 'not_found' | 'unavailable' | 'not_covered';

const indicators = {
  found: {
    label: 'Registro encontrado',
    summary: 'Com registro',
    icon: AlertCircle,
    color: 'bg-amber-50 text-amber-900',
    priority: 0,
  },
  not_found: {
    label: 'Nenhum registro encontrado na fonte',
    summary: 'Sem registro na fonte',
    icon: CircleCheck,
    color: 'bg-teal-50 text-teal-900',
    priority: 1,
  },
  not_covered: {
    label: 'Fora da cobertura da fonte',
    summary: 'Fora da cobertura',
    icon: CircleHelp,
    color: 'bg-slate-100 text-slate-700',
    priority: 3,
  },
  unavailable: {
    label: 'Informação indisponível',
    summary: 'Indisponíveis',
    icon: CircleHelp,
    color: 'bg-slate-100 text-slate-700',
    priority: 2,
  },
} as const;

const statuses = ['found', 'not_found', 'unavailable'] as const;

function evidenceStatus(status?: string): EvidenceStatus {
  if (status === 'found' || status === 'not_found' || status === 'not_covered') return status;
  return 'unavailable';
}

function sourceLabel(source?: string) {
  if (source === 'placadata') return 'Placadata';
  if (source === 'credpro') return 'CredPro';
}

export function ReportEvidence({ report, heading: Heading = 'h2', commercialV1, full }: {
  report: ReportEvidenceData; heading?: 'h2' | 'h3' | 'h4'; commercialV1?: boolean; full?:boolean;
}) {
  const counts = { found: 0, not_found: 0, unavailable: 0, not_covered: 0 };
  const includedSections = full ? fullSections.filter(([key])=>['auction','accident','theft','recall','lien'].includes(key) || report.provenance?.[key]!==undefined) : commercialV1
    ? sections.filter(([key]) => key !== 'restrictions')
    : report.recall ? [...sections, ['recall', 'Recall'] as const] : sections;
  const categories = includedSections.map(([key, label]) => {
    const item:Evidence|undefined = full ? {status:report.provenance?.[key as FullCategory],source:'credpro'} : report[key];
    const status = evidenceStatus(item?.status);
    counts[status] += 1;
    return { key, label, item, status };
  }).sort((left, right) => indicators[left.status].priority - indicators[right.status].priority);

  return (
    <div className="space-y-4">
      <Card className="space-y-3" aria-label="Resumo das categorias">
        <Heading className="text-lg font-bold">Resumo das categorias</Heading>
        <dl className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-3">
          {(counts.not_covered ? [...statuses, 'not_covered' as const] : statuses).map(status => {
            const indicator = indicators[status];
            return (
              <div key={status} className={'rounded-xl px-3 py-3 ' + indicator.color}>
                <dt className="text-sm leading-tight">{indicator.summary}</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums">{counts[status]}</dd>
              </div>
            );
          })}
        </dl>
        {counts.unavailable > 0 && (
          <p className="text-sm leading-relaxed text-slate-600">
            Nas categorias indisponíveis, a fonte não permitiu confirmar se há registros.
          </p>
        )}
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {categories.map(({ key, label, item, status }) => {
          const { icon: Icon, label: statusLabel, color } = indicators[status];
          const count = item?.details?.occurrenceCount;
          const source = sourceLabel(item?.source);
          return (
            <Card key={key} className="space-y-3">
              <Heading className="text-lg font-bold">{label}</Heading>
              <p className={'flex w-fit items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-semibold ' + color}>
                <Icon size={16} className="shrink-0" aria-hidden="true" />
                {statusLabel}
              </p>
              {status === 'found' && typeof count === 'number' && Number.isSafeInteger(count) && count > 0 && (
                <p className="text-sm">{count} {count === 1 ? 'ocorrência encontrada' : 'ocorrências encontradas'}</p>
              )}
              {source && <p className="text-sm text-slate-600">Fonte consultada · {source}</p>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

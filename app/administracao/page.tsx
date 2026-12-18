import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { emailCookie, sessionPattern } from '../../lib/server/browser-session';
import { SiteShell } from '../../components/layout/site-shell';
import { Card } from '../../components/ui/card';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title:'Administração', robots:{ index:false, follow:false }, referrer:'no-referrer' };

type Plan = { plan:string; funded_orders:number; ready_orders:number; gross_cents:number };
type Cost = { provider:string; plan:string; requests:number; confirmed_cents:number; unconfirmed_cents:number; uncertain_requests:number };
type Provider = { provider:string; insufficient_balance:number; failures:number; requests:number };
type Snapshot = { generatedAt:string; monthStart:string; plans:Plan[]; costs:Cost[]; providers:Provider[]; reviewJobs:number; reviewReasons?:{reason:string;total:number}[]; lateOrders:number; dailyReservedCents:number; monthlyReservedCents:number; dailyLimitCents:number|null; monthlyLimitCents:number|null };
const reviewLabels:Record<string,{title:string;action:string}> = {
  delivery_review:{title:'Entrega em revisão',action:'Conferir a entrega e a janela de idempotência do e-mail.'},
  payment_review:{title:'Pagamento em revisão',action:'Conciliar o pagamento e eventuais estornos no Mercado Pago.'},
  charge_review:{title:'Cobrança do fornecedor em revisão',action:'Conciliar o lançamento antes de qualquer nova consulta.'},
  component_review:{title:'Componente de relatório em revisão',action:'Investigar a resposta e a cobertura do fornecedor.'},
  report_exists:{title:'Relatório já existente',action:'Conferir a disponibilidade e o acesso do comprador.'},
  manual_investigation:{title:'Investigação manual',action:'Conferir o histórico do pedido e do worker.'},
};
const money = (cents:number) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
async function loadSnapshot(): Promise<Snapshot | null> {
  const secret = process.env.OPERATIONS_ADMIN_BFF_SECRET;
  const base = process.env.SERVICE_URL;
  if (process.env.FEATURE_OPERATIONS_ADMIN_ENABLED !== 'true' || !secret || Buffer.byteLength(secret)<32 || !base) return null;
  const session = (await cookies()).get(emailCookie)?.value;
  if (!session || !sessionPattern.test(session)) return null;
  try {
    const response = await fetch(new URL('/api/internal/operations',base), { cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000),
      headers:{ Authorization:'Bearer '+secret,'x-placa-email-session':session } });
    if (!response.ok) return null;
    return await response.json() as Snapshot;
  } catch { return null; }
}

export default async function OperationsAdmin() {
  const snapshot = await loadSnapshot();
  if (!snapshot) notFound();
  const gross = snapshot.plans.reduce((sum,p)=>sum+p.gross_cents,0);
  const confirmed = snapshot.costs.reduce((sum,p)=>sum+p.confirmed_cents,0);
  const unconfirmed = snapshot.costs.reduce((sum,p)=>sum+p.unconfirmed_cents,0);
  const stats = [
    ['Receita de pedidos elegíveis (mês)',money(gross)],
    ['Custo confirmado (mês)',money(confirmed)],
    ['Exposição não confirmada (mês)',money(unconfirmed)],
    ['Reservas da prévia hoje',money(snapshot.dailyReservedCents)],
    ['Reservas da prévia no mês',money(snapshot.monthlyReservedCents)],
    ['Jobs em revisão',String(snapshot.reviewJobs)],
    ['Pedidos pagos atrasados',String(snapshot.lateOrders)],
  ];
  return <SiteShell>
    <header className="space-y-2"><h1 className="font-display text-3xl font-bold">Administração operacional</h1>
      <p className="text-sm text-slate-600">Dados agregados do PostgreSQL. Somente leitura. Período mensal em UTC; atualizado em {new Date(snapshot.generatedAt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}.</p></header>
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Indicadores">
      {stats.map(([label,value])=><Card key={label}><p className="text-sm text-slate-600">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></Card>)}
    </section>
    <Card className="space-y-3"><h2 className="font-bold text-lg">Vendas por plano</h2>
      {snapshot.plans.length===0 ? <p>Nenhum pedido elegível no período.</p> :
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th scope="col">Plano</th><th scope="col">Pagos</th><th scope="col">Prontos</th><th scope="col">Receita bruta</th></tr></thead><tbody>
        {snapshot.plans.map(p=><tr key={p.plan} className="border-t border-slate-200"><td className="py-2">{p.plan}</td><td>{p.funded_orders}</td><td>{p.ready_orders}</td><td>{money(p.gross_cents)}</td></tr>)}
      </tbody></table></div>}
      <p className="text-xs text-slate-600">Receita elegível exclui pagamentos divergentes, duplicados e estornados. Não representa saldo liquidado; taxas e demais despesas não foram conciliadas.</p>
    </Card>
    <Card className="space-y-3"><h2 className="font-bold text-lg">Custos por fornecedor e plano</h2>
      {snapshot.costs.length===0 ? <p>Sem registros de fornecedores no período.</p> :
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th scope="col">Fornecedor</th><th scope="col">Plano</th><th scope="col">Chamadas</th><th scope="col">Confirmado</th><th scope="col">Não confirmado</th><th scope="col">Incertas</th></tr></thead><tbody>
        {snapshot.costs.map(p=><tr key={p.provider+':'+p.plan} className="border-t border-slate-200"><td className="py-2">{p.provider}</td><td>{p.plan}</td><td>{p.requests}</td><td>{money(p.confirmed_cents)}</td><td>{money(p.unconfirmed_cents)}</td><td>{p.uncertain_requests}</td></tr>)}
      </tbody></table></div>}
    </Card>
    <Card className="space-y-3"><h2 className="font-bold text-lg">Triagem de pedidos em revisão</h2>
      {!snapshot.reviewReasons ? <p>Detalhamento temporariamente indisponível.</p> :
      snapshot.reviewReasons.length===0 ? <p>Nenhum job em revisão nos últimos 30 dias.</p> :
      <ul className="space-y-3">{snapshot.reviewReasons.map(({reason,total})=>{
        const label=reviewLabels[reason] ?? reviewLabels.manual_investigation;
        return <li key={reason} className="border-b border-slate-200 pb-2"><p className="font-semibold">{label.title}: {total}</p><p className="text-sm text-slate-600">{label.action}</p></li>;
      })}</ul>}
      <p className="text-xs text-slate-600">Classificação de triagem, não autorização para reprocessar. Nenhum dado pessoal é listado.</p>
    </Card>
    <Card className="space-y-3"><h2 className="font-bold text-lg">Sinais de atenção — últimos 15 minutos</h2>
      {snapshot.providers.length===0 ? <p>Sem chamadas recentes registradas; isto não comprova disponibilidade.</p> : snapshot.providers.map(p=><p key={p.provider} className="text-sm">{p.provider}: {p.requests} chamadas, {p.failures} falhas, {p.insufficient_balance} sem saldo.</p>)}
      {snapshot.dailyLimitCents !== null && snapshot.dailyReservedCents >= snapshot.dailyLimitCents*0.8 && <p role="status" className="font-semibold">A prévia atingiu pelo menos 80% do teto diário configurado.</p>}
      {snapshot.monthlyLimitCents !== null && snapshot.monthlyReservedCents >= snapshot.monthlyLimitCents*0.8 && <p role="status" className="font-semibold">A prévia atingiu pelo menos 80% do teto mensal configurado.</p>}
      {(snapshot.reviewJobs>0 || snapshot.lateOrders>0) && <p role="status" className="font-semibold">Há entregas que exigem revisão manual. Não repetir chamadas tarifadas sem conciliação.</p>}
    </Card>
  </SiteShell>;
}

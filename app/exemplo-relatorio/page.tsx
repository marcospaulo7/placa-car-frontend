import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteShell } from '../../components/layout/site-shell';
import { Card } from '../../components/ui/card';
export const metadata: Metadata = {title:'Relatório de exemplo',robots:{index:false,follow:false}};
const sections = [
  {title:'Identificação', fields:[['Placa','Exemplo fictício — sem placa real'],['Marca e modelo','Veículo demonstrativo'],['Ano-modelo','Não se aplica']]},
  {title:'Raio-X do Veículo — composição prevista',fields:[['Ficha técnica','Exemplo de seção; depende da cobertura'],['Referência FIPE','Exemplo de seção; depende da versão identificada']]},
  {title:'Histórico do Veículo — composição prevista',fields:[['Leilão','Não consultado'],['Sinistro','Não consultado'],['Roubo ou furto','Não consultado'],['Recall e gravame','Não consultados']]},
];
export default function SampleReport() {
  return <SiteShell compact>
    <header className="space-y-3"><p className="font-semibold text-brand-700">Demonstração — sem dados de um veículo real</p><h1 className="font-display text-3xl font-bold">Como um relatório pode ser organizado</h1><p className="text-slate-600">Este exemplo mostra a organização das categorias, não é um relatório emitido e não confirma cobertura nem ausência de ocorrências. Não realiza chamadas externas.</p></header>
    {sections.map(section=><Card key={section.title} className="space-y-3"><h2 className="text-lg font-bold">{section.title}</h2><dl className="divide-y divide-slate-200">{section.fields.map(([name,value])=><div key={name} className="grid gap-1 py-3 sm:grid-cols-2"><dt className="font-semibold">{name}</dt><dd className="text-slate-600">{value}</dd></div>)}</dl></Card>)}
    <Link href="/" className="inline-flex rounded-xl bg-brand-900 px-4 py-3 font-semibold text-white">Ver opções de consulta</Link>
  </SiteShell>;
}

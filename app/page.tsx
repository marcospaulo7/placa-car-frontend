import Link from 'next/link';
import { ArrowRight, FileSearch, ListChecks, ScanLine, ShieldCheck, WalletCards } from 'lucide-react';
import { SiteShell } from '../components/layout/site-shell';
import { Card } from '../components/ui/card';
import { CommerceLandingView } from '../features/analytics/commerce-landing-view';
import { CommercialCatalog } from '../features/consultations/commercial-catalog';

const benefits = [
  { icon: FileSearch, title: 'Identificação veicular', text: 'Confira os dados disponíveis para a placa informada, como marca, modelo e ano.' },
  { icon: ShieldCheck, title: 'Histórico por categoria', text: 'Confira quais categorias o relatório disponível cobre para a sua consulta.' },
  { icon: WalletCards, title: 'Compra avulsa', text: 'Confira o plano e o valor antes de pagar pelo Mercado Pago.' },
];

const questions = [
  ['O que preciso para consultar?', 'Informe uma placa brasileira no formato antigo ou Mercosul. As opções disponíveis aparecem na própria página.'],
  ['O que significa uma categoria bloqueada?', 'O cadeado indica o plano previsto para a categoria. A composição depende da cobertura confirmada. O bloqueio não indica que o veículo tenha uma ocorrência.'],
  ['Quando recebo o relatório?', 'Acompanhe o processamento em Minhas consultas após a confirmação do pagamento.'],
  ['Como acesso minhas consultas depois?', 'Abra Minhas consultas. Use o código temporário enviado ao e-mail que você informou na compra.'],
];

export default function Home() {
  return (
    <SiteShell>
      <CommerceLandingView />
      <CommercialCatalog />

      <section className="motion-reveal space-y-4 rounded-3xl bg-brand-900 p-5 text-white sm:p-8" aria-labelledby="como-funciona">
        <h2 id="como-funciona" className="font-display text-3xl font-bold tracking-tight">Como funciona</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {[
            { icon: ScanLine, title: 'Informe a placa', text: 'Use o formato brasileiro antigo ou Mercosul.' },
            { icon: FileSearch, title: 'Confira a identificação', text: 'Veja marca, modelo e ano disponíveis para a placa.' },
            { icon: ListChecks, title: 'Escolha o que consultar', text: 'Compare a cobertura dos relatórios e acompanhe seu pedido pelo e-mail.' },
          ].map(({ icon: Icon, title, text }) => <li key={title} className="rounded-2xl border border-white/15 p-4">
            <Icon size={22} className="mb-3 text-mint" aria-hidden="true" />
            <h3 className="font-bold">{title}</h3>
            <p className="mt-1 text-sm text-slate-200">{text}</p>
          </li>)}
        </ol>
      </section>

      <section className="motion-reveal space-y-4 py-2" aria-labelledby="beneficios">
        <h2 id="beneficios" className="font-display text-3xl font-bold tracking-tight">O que você pode consultar</h2>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="motion-card space-y-2 p-4">
              <Icon size={20} className="motion-icon text-brand-700" aria-hidden="true" />
              <h3 className="font-bold">{title}</h3>
              <p className="text-sm leading-snug text-slate-600">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="motion-reveal motion-card border-teal-200 bg-teal-50 p-5">
        <h2 className="font-bold">Já fez uma consulta?</h2>
        <p className="text-sm text-slate-600">Acompanhe o pedido e acesse seus resultados.</p>
        <Link href="/minhas-consultas" className="mt-2 inline-flex items-center gap-2 font-semibold text-brand-700 underline">
          Abrir Minhas consultas <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </Card>

      <section className="motion-reveal space-y-3" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-3xl font-bold tracking-tight">Perguntas frequentes</h2>
        {questions.map(([question, answer]) => (
          <details key={question} className="motion-faq rounded-xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer font-semibold">{question}</summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{answer}</p>
          </details>
        ))}
      </section>
    </SiteShell>
  );
}

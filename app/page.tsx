import Link from 'next/link';
import { ArrowRight, FileSearch, ShieldCheck, WalletCards } from 'lucide-react';
import { SiteShell } from '../components/layout/site-shell';
import { Card } from '../components/ui/card';
import { GuestOrderForm } from '../features/consultations/guest-orders';
import { OwnerLookupForm } from '../features/consultations/owner-lookup-form';

const benefits = [
  { icon: FileSearch, title: 'Identificação veicular', text: 'Confira os dados disponíveis para a placa informada, como marca, modelo e ano.' },
  { icon: ShieldCheck, title: 'Histórico por categoria', text: 'Veja o que cada relatório disponível cobre, incluindo leilão, sinistro, roubo ou furto e restrições.' },
  { icon: WalletCards, title: 'Compra avulsa', text: 'Confira o plano e o valor antes de pagar pelo Mercado Pago.' },
];

const questions = [
  ['O que preciso para consultar?', 'Informe uma placa brasileira no formato antigo ou Mercosul. As opções disponíveis aparecem na própria página.'],
  ['O que significa uma categoria bloqueada?', 'A categoria faz parte do relatório contratado e depende da cobertura das fontes. O bloqueio não indica que o veículo tenha uma ocorrência.'],
  ['Quando recebo o relatório?', 'Acompanhe o processamento em Minhas consultas após a confirmação do pagamento.'],
  ['Como acesso minhas consultas depois?', 'Abra Minhas consultas. Para compras vinculadas ao e-mail, use o código temporário enviado ao endereço da compra. Para pedidos antigos, use o código de recuperação que você já recebeu.'],
];

export default function Home() {
  return (
    <SiteShell className="max-w-[56rem]">
      <section className="space-y-5" aria-labelledby="home-heading">
        <h1 id="home-heading" className="max-w-3xl text-4xl leading-[1.04] font-extrabold tracking-tight text-balance sm:text-5xl">
          Vai comprar um usado? Comece pela placa.
        </h1>
        <p className="max-w-2xl text-base leading-relaxed sm:text-lg">
          Identifique o veículo e confira quais informações de histórico estão disponíveis antes de decidir pela compra.
        </p>
        <GuestOrderForm inline fallback={<OwnerLookupForm publicLookup inline />} />
      </section>

      <section className="space-y-4 py-2" aria-labelledby="beneficios">
        <h2 id="beneficios" className="text-2xl font-bold">O que você pode consultar</h2>
        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="space-y-2 p-4">
              <Icon size={20} className="text-brand-700" aria-hidden="true" />
              <h3 className="font-bold">{title}</h3>
              <p className="text-sm leading-snug text-slate-600">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="border-slate-200 bg-[#e7eef4] p-4">
        <h2 className="font-bold">Já fez uma consulta?</h2>
        <p className="text-sm text-slate-600">Acompanhe o pedido e acesse seus resultados.</p>
        <Link href="/minhas-consultas" className="mt-2 inline-flex items-center gap-2 font-semibold text-brand-700 underline">
          Abrir Minhas consultas <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </Card>

      <section className="space-y-3" aria-labelledby="faq">
        <h2 id="faq" className="text-2xl font-bold">Perguntas frequentes</h2>
        {questions.map(([question, answer]) => (
          <details key={question} className="rounded-xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer font-semibold">{question}</summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{answer}</p>
          </details>
        ))}
      </section>
    </SiteShell>
  );
}

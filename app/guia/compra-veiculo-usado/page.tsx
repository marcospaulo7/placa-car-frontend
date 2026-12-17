import Link from 'next/link';
import { SiteShell } from '../../../components/layout/site-shell';
import { publicPageMetadata } from '../../../lib/public-seo';

export const metadata = publicPageMetadata(
  '/guia/compra-veiculo-usado',
  'O que verificar antes de comprar um carro usado',
  'Checklist para avaliar um veículo usado: identificação pela placa, referências de preço, condição mecânica, documentação e histórico disponível.',
);

export default function UsedCarGuide() {
  return <SiteShell compact>
    <article className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8">
      <header className="space-y-3">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">O que verificar antes de comprar um carro usado?</h1>
        <p className="text-slate-600">Uma consulta pela placa ajuda a começar a investigação. Combine as informações disponíveis com a avaliação presencial, a documentação e a procedência do veículo.</p>
      </header>
      <section className="space-y-2">
        <h2 className="font-display text-xl font-bold">1. Confira a identificação do veículo</h2>
        <p>Compare marca, modelo e ano-modelo com o anúncio e a documentação apresentada pelo vendedor. Se algo não coincidir, esclareça a divergência antes de assumir qualquer compromisso.</p>
        <Link href="/" className="font-semibold text-brand-700 underline">Consultar identificação pela placa</Link>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-xl font-bold">2. Compare o preço com referências equivalentes</h2>
        <p>Considere versões, motorização, ano-modelo, quilometragem e conservação semelhantes. Uma referência FIPE é um ponto de partida, não uma garantia do preço final de negociação.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-xl font-bold">3. Investigue o histórico disponível</h2>
        <p>Quando houver cobertura, informações sobre leilão, sinistro ou recall podem ajudar a identificar pontos que merecem investigação. A falta de um registro não comprova que o veículo nunca teve uma ocorrência. Confira o alcance e as limitações de cada relatório antes de contratar.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-xl font-bold">4. Avalie o estado físico e mecânico</h2>
        <p>Observe sinais de reparo, desgaste irregular, luzes de alerta e histórico de manutenção. Uma avaliação independente por profissional de confiança pode complementar as informações de uma consulta online.</p>
      </section>
      <section className="space-y-2">
        <h2 className="font-display text-xl font-bold">5. Confirme documentação e condições da compra</h2>
        <p>Peça ao vendedor a documentação necessária e confira as informações nos canais oficiais pertinentes. Não faça pagamentos antecipados diante de inconsistências ou pressão para fechar o negócio.</p>
      </section>
      <p className="text-sm text-slate-600">Os relatórios do Placa Car dependem da cobertura das fontes consultadas e não substituem uma vistoria ou verificação documental independente.</p>
      <Link href="/" className="inline-flex rounded-xl bg-brand-900 px-4 py-3 font-semibold text-white">Consultar uma placa</Link>
    </article>
  </SiteShell>;
}

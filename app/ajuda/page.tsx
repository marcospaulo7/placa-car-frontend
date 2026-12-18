import Link from 'next/link';
import type { Metadata } from 'next';
import { SiteShell } from '../../components/layout/site-shell';
import { Card } from '../../components/ui/card';
export const metadata:Metadata = {title:'Ajuda e atendimento',robots:{index:false,follow:false}};
export default function Help() {
  const contact = process.env.SUPPORT_EMAIL?.trim();
  const verifiedContact = contact && /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(contact) ? contact : null;
  return <SiteShell compact>
    <h1 className="font-display text-3xl font-bold">Ajuda e atendimento</h1>
    <Card className="space-y-3"><h2 className="font-bold">Não recebeu ou não consegue abrir seu relatório?</h2><p>Entre em Minhas consultas usando o mesmo e-mail informado na compra. Verifique o status do pedido antes de tentar outra compra.</p><Link href="/minhas-consultas" className="font-semibold underline">Acompanhar meu pedido</Link></Card>
    <Card className="space-y-3"><h2 className="font-bold">Pagamento ou informações do relatório</h2><p>Se houver divergência, não repita o pagamento. Guarde o número do pedido e a descrição do problema. Não envie códigos de acesso, senhas, documentos ou dados de cartão.</p>
    {verifiedContact ? <a href={'mailto:'+verifiedContact} className="font-semibold text-brand-700 underline">Falar com o atendimento por e-mail</a> : <p className="text-sm text-slate-600">O canal de atendimento por e-mail ainda está em configuração.</p>}</Card>
    <Card className="space-y-2"><h2 className="font-bold">Pedido de reembolso</h2><p>Solicitações são analisadas individualmente. Informe o número do pedido ao atendimento; não compartilhe dados bancários nem códigos de acesso.</p></Card>
  </SiteShell>;
}

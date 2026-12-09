import type {ReactNode} from 'react';
import type {Metadata} from 'next';
import './demo.css';
export const metadata:Metadata={
 title:{default:'Placa Car | Consulta veicular pela placa',template:'%s | Placa Car'},
 description:'Consulte informações do veículo, referências FIPE e opções de relatórios de histórico. Disponibilidade conforme as fontes consultadas.',
 robots:{index:false,follow:false},
 openGraph:{title:'Placa Car | Consulta veicular',description:'Informações para avaliar um veículo antes da compra.',locale:'pt_BR',type:'website'}
};
export default function Layout({children}:{children:ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>;}

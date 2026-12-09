'use client';
import {useEffect,useState} from 'react';
const labels:Record<string,string>={pending:'Aguardando confirmação do pagamento',paid:'Pagamento confirmado',processing:'Processando relatório',ready:'Relatório disponível',failed:'Pedido em revisão',refunded:'Pagamento estornado'};
export default function CheckoutResult(){
 const [id,setId]=useState(''),[status,setStatus]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{setId(sessionStorage.getItem('placa_order')||'');},[]);
 async function refresh(){setBusy(true);setMessage('');try{
 const r=await fetch('/api/orders/status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:id}),cache:'no-store'});
 if(!r.ok)throw Error();const data=await r.json();setStatus(data.status);
 }catch{setMessage('Não foi possível consultar o pedido.');}finally{setBusy(false);}}
 return <main><h1>Acompanhe seu pedido</h1><p>O retorno do checkout não confirma o pagamento.</p><p>{id&&'Pedido: '+id}</p><p role="status">{labels[status]||'Consulte a situação do pedido.'} {message}</p><button disabled={!id||busy} onClick={()=>void refresh()}>Atualizar situação</button>{status==='ready'&&<p>Verifique seu e-mail ou <a href="/report/recover">solicite um novo link</a>.</p>}<p><a href="/">Voltar ao início</a></p></main>;
}

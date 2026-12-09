'use client';
import { useState } from 'react';
import '../demo.css';
export default function Home(){
 const [plate,setPlate]=useState(''),[stage,setStage]=useState(0),[plan,setPlan]=useState('provenance'),[email,setEmail]=useState(''),[error,setError]=useState('');
 const [consultationId,setConsultationId]=useState(''),[busy,setBusy]=useState(false),[reportToken,setReportToken]=useState('');
 async function call(body:Record<string,unknown>){
 const response=await fetch('/api/demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
 if(!response.ok)throw Error('Não foi possível completar a simulação.');
 return response.json();
 }
 async function run(fn:()=>Promise<void>){setBusy(true);setError('');try{await fn();}catch{setError('Não foi possível completar a simulação.');}finally{setBusy(false);}}
 const price=plan==='complete'?'24,90':'12,90';
 return <main className="shell"><header><strong>PLACA<span>CAR</span></strong><small>DEMONSTRAÇÃO • SEM COBRANÇA</small></header><section className="hero"><p>CONSULTA VEICULAR</p><h1>Conheça o veículo antes de comprar.</h1><p>Consulte a placa e descubra informações para decidir com mais segurança.</p><form onSubmit={e=>{e.preventDefault();if(!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate)){setError('Informe uma placa válida');return;}void run(async()=>{const result=await call({action:'consult',plate,key:crypto.randomUUID()});setConsultationId(result.id);setStage(1);});}}><input aria-label="Placa" placeholder="ABC1D23" maxLength={7} value={plate} onChange={e=>{setPlate(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''));setStage(0);}}/><button disabled={busy}>Consultar grátis</button></form><p role="alert">{error}</p></section>
 {stage>=1&&<section><h2>Resultado fictício • {plate}</h2><div className="panel"><h3>Veículo de demonstração</h3><p>Modelo Exemplo 2020 • FIPE ilustrativa: R$ 65.000</p><p>Não representa dados reais da placa informada.</p></div><h2>Escolha seu relatório</h2><div className="plans">{[['provenance','Procedência','12,90','Indicadores de leilão, sinistro e restrições'],['complete','Completo','24,90','Procedência e detalhes adicionais de histórico']].map(([id,name,value,desc])=><article className="panel" key={id}><h3>{name}</h3><h2>R$ {value}</h2><p>{desc}</p><button onClick={()=>{setPlan(id);setStage(2);}}>Simular compra</button></article>)}</div></section>}
 {stage===2&&<section className="panel"><h2>Checkout simulado • R$ {price}</h2><form onSubmit={e=>{e.preventDefault();void run(async()=>{const order=await call({action:'order',consultationId,product:plan,email});const payment=await call({action:'confirm',id:order.id,amount:order.amount});if(!payment.token)throw Error('Missing report');setReportToken(payment.token);setStage(3);});}}><input type="email" required placeholder="email@exemplo.com" value={email} onChange={e=>setEmail(e.target.value)}/><button disabled={busy}>Simular confirmação</button></form><p>Não informe dados reais. Nenhum pagamento ou e-mail será enviado.</p></section>}
 {stage===3&&<section className="panel"><h2>Pagamento fictício confirmado</h2><p>Relatório de demonstração disponível. Nenhuma evidência real foi consultada.</p><button disabled={busy} onClick={()=>void run(async()=>{const report=await call({action:'report',token:reportToken});if(!report?.simulated)throw Error('Invalid report');setStage(4);})}>Abrir relatório</button></section>}
 {stage===4&&<section className="panel"><h2>Relatório demonstrativo</h2><p>Leilão: indisponível • Sinistro: indisponível • Restrições: indisponível</p><p>Acesso validado pelo token temporário de demonstração. Nenhum e-mail enviado.</p></section>}
 <footer>Placa Car • Protótipo sem serviços externos</footer></main>;
}

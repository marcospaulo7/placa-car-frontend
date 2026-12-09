'use client';
import {useEffect,useRef,useState} from 'react';
type Evidence={status?:string;source?:string;observedAt?:string;details?:{occurrenceCount?:number}};
type Report=Partial<Record<'auction'|'accident'|'theft'|'restrictions',Evidence>>;
const sections=[['auction','Leilão'],['accident','Sinistro'],['theft','Roubo ou furto'],['restrictions','Restrições']] as const;
const statusLabel=(status?:string)=>status==='found'?'Registro encontrado':status==='not_found'?'Nenhum registro encontrado na fonte consultada':'Informação indisponível';
export default function ReportPage(){
 const [result,setResult]=useState<Report|null>(null),[error,setError]=useState('');
 const request=useRef<Promise<Report>|null>(null);
 useEffect(()=>{
 if(!request.current){
 const token=new URLSearchParams(window.location.hash.slice(1)).get('token');
 if(!token||!/^[A-Za-z0-9_-]{43}$/.test(token)){setError('Link inválido ou expirado.');return;}
 window.history.replaceState(null,'',window.location.pathname);
 request.current=fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();return r.json();});
 }
 let active=true;
 request.current.then(data=>{if(active)setResult(data);}).catch(()=>{if(active)setError('Relatório indisponível.');});
 return ()=>{active=false;};
 },[]);
 return <main className="private-page"><h1>Relatório privado</h1>{error?<p role="alert">{error} <a href="/report/recover">Recuperar acesso</a></p>:result?<><p className="muted">Os resultados refletem as fontes consultadas. Ausência de registro não garante ausência de ocorrências.</p><section className="evidence">{sections.map(([key,label])=>{const item=result[key];return <article className="panel" key={key}><h2>{label}</h2><p className="evidence-status">{statusLabel(item?.status)}</p>{typeof item?.details?.occurrenceCount==='number'&&<p>Ocorrências: {item.details.occurrenceCount}</p>}{item?.source&&<p className="muted">Fonte: {item.source}</p>}</article>;})}</section></>:<p role="status">Carregando relatório...</p>}<p><a href="/">Voltar ao início</a></p></main>;
}

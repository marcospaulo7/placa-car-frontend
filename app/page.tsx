'use client';
import {useState,useRef} from 'react';
import './demo.css';
type Vehicle={plate:string;make:string;model:string;year:number;fipe?:{month:string;priceCents:number}[];technical?:Record<string,string>};
type Product={code:string;priceCents:number;active:boolean};
const money=(c:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(c/100);
async function post(path:string,body:unknown){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
 const data=await r.json();if(!r.ok)throw Error(r.status===404?'Veículo não encontrado.':r.status===429?'Aguarde antes de tentar novamente.':'Serviço temporariamente indisponível.');
 return data;
}
export default function Home(){
 const [plate,setPlate]=useState(''),[vehicle,setVehicle]=useState<Vehicle|null>(null),[id,setId]=useState(''),[products,setProducts]=useState<Product[]>([]),[plan,setPlan]=useState<Product|null>(null),[email,setEmail]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const lookupKey=useRef(''),orderKey=useRef('');
 async function run(task:()=>Promise<void>){setBusy(true);setError('');try{await task();}catch(e){setError(e instanceof Error?e.message:'Serviço indisponível.');}finally{setBusy(false);}}
 return <main className="shell"><header><strong>PLACA<span>CAR</span></strong></header><section className="hero"><h1>Conheça o veículo antes de comprar.</h1><form onSubmit={e=>{e.preventDefault();void run(async()=>{lookupKey.current||=crypto.randomUUID();const result=await post('/api/consultations',{plate,key:lookupKey.current});if(result.status!=='ready'||!result.vehicle){setError('Consulta ainda indisponível. Tente novamente.');return;}setVehicle(result.vehicle);setId(result.id);const catalog=await fetch('/api/products',{cache:'no-store'});if(catalog.ok)setProducts((await catalog.json()).products);});}}><input aria-label="Placa" required pattern="[A-Z]{3}[0-9][A-Z0-9][0-9]{2}" maxLength={7} disabled={busy} value={plate} placeholder="ABC1D23" onChange={e=>{setPlate(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''));lookupKey.current='';orderKey.current='';setVehicle(null);setPlan(null);setId('');}}/><button disabled={busy}>Consultar grátis</button></form><p role="alert">{error}</p></section>
 {vehicle&&<section className="panel"><h2>{vehicle.make} {vehicle.model} {vehicle.year}</h2><h3>Referências FIPE</h3>{vehicle.fipe?.length?<ul>{vehicle.fipe.map((f,i)=><li key={i}>{f.month}: {money(f.priceCents)}</li>)}</ul>:<p>Indisponível</p>}<h3>Ficha técnica</h3>{Object.entries(vehicle.technical||{}).map(([k,v])=><p key={k}>{k}: {v}</p>)}<div className="plans">{products.filter(p=>p.code!=='free').map(p=><article className="panel" key={p.code}><h3>{p.code==='complete'?'Completo':'Procedência'}</h3><p>{money(p.priceCents)}</p><button disabled={!p.active||busy} onClick={()=>{setPlan(p);orderKey.current='';}}>{p.active?'Selecionar':'Indisponível'}</button></article>)}</div></section>}
 {plan&&<section className="panel"><h2>Checkout — {money(plan.priceCents)}</h2><form onSubmit={e=>{e.preventDefault();void run(async()=>{orderKey.current||=crypto.randomUUID();const order=await post('/api/orders',{consultationId:id,product:plan.code,email,key:orderKey.current});const url=new URL(order.url);if(url.protocol!=='https:'||!['www.mercadopago.com.br','mercadopago.com.br'].includes(url.hostname))throw Error('Checkout indisponível.');sessionStorage.setItem('placa_order',order.id);window.location.assign(url.href);});}}><input type="email" aria-label="E-mail" maxLength={254} required disabled={busy} value={email} onChange={e=>{setEmail(e.target.value);orderKey.current='';}}/><button disabled={busy}>Continuar para pagamento</button></form><p>O relatório será disponibilizado após a confirmação do pagamento.</p></section>}
 <footer><a href="/report/recover">Recuperar relatório</a></footer></main>;
}

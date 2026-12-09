'use client';
import {useEffect,useState} from 'react';
export default function Report(){
 const [result,setResult]=useState<unknown>(null),[error,setError]=useState('');
 useEffect(()=>{
 const token=new URLSearchParams(window.location.hash.slice(1)).get('token');
 if(!token){setError('Link inválido ou expirado.');return;}
 window.history.replaceState(null,'',window.location.pathname);
 fetch('/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();setResult(await r.json());}).catch(()=>setError('Relatório indisponível.'));
 },[]);
 return <main><h1>Relatório privado</h1>{error?<p role="alert">{error}</p>:result?<pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(result,null,2)}</pre>:<p>Carregando...</p>}</main>;
}

'use client';
import {useState} from 'react';
export default function Recover(){
 const [id,setId]=useState(''),[email,setEmail]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 return <main><h1>Recuperar relatório</h1><p>Informe o identificador do pedido e o e-mail utilizado na compra.</p><form onSubmit={async e=>{e.preventDefault();setBusy(true);try{const r=await fetch('/api/reports/recover',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderId:id,email})});setMessage(r.ok?'Se o pedido estiver elegível, enviaremos um novo link ao e-mail cadastrado.':'Não foi possível solicitar o link.');}catch{setMessage('Serviço indisponível.');}finally{setBusy(false);}}}><label>Identificador do pedido <input value={id} onChange={e=>setId(e.target.value)} required maxLength={36}/></label><label>E-mail da compra <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></label><button disabled={busy}>Solicitar link</button></form><p role="status">{message}</p></main>;
}

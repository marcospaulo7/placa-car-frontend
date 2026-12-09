'use client';
import { useState, type FormEvent } from 'react';
export function PlateForm() {
  const [plate,setPlate]=useState('');
  const [result,setResult]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent) {
    event.preventDefault();setBusy(true);setResult('');
    try {
      const res=await fetch('/api/consultations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({plate})});
      const data=await res.json();
      setResult(res.ok && data.simulated ? 'Demonstração: '+data.vehicle.make+' '+data.vehicle.model+' '+data.vehicle.year : 'Consulta indisponível ou placa inválida.');
    } catch {setResult('Serviço indisponível.');} finally {setBusy(false);}
  }
  return <form onSubmit={submit}><label htmlFor="plate">Placa do veículo</label><input id="plate" value={plate} onChange={e=>setPlate(e.target.value.toUpperCase())} maxLength={8} required placeholder="ABC1D23"/><button disabled={busy}>{busy?'Consultando…':'Consultar placa'}</button><p role="status">{result}</p></form>;
}

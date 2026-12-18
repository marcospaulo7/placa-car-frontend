'use client';
import { useEffect, useState } from 'react';
import { commerceAnalyticsAllowed, commerceConsentEvent, trackCommerceEvent } from '../../lib/analytics/commerce';
const options = [
  ['helpful','Sim'],
  ['partially_helpful','Em parte'],
  ['not_helpful','Não'],
] as const;
export function ReportFeedback({ plan }: { plan: string }) {
  const [enabled,setEnabled] = useState(false);
  const [answered,setAnswered] = useState(false);
  useEffect(()=>{
    const update=()=>setEnabled(commerceAnalyticsAllowed());
    update();
    window.addEventListener(commerceConsentEvent,update);
    return ()=>window.removeEventListener(commerceConsentEvent,update);
  },[]);
  if (!enabled) return null;
  return <section className="space-y-2 border-t border-slate-200 pt-4 print:hidden" aria-label="Avaliação do relatório">
    <h3 className="font-semibold">O relatório ajudou na sua decisão?</h3>
    {answered ? <p role="status" className="text-sm">Obrigado pelo retorno.</p> :
    <div className="flex flex-wrap gap-2">{options.map(([feedback,label])=><button key={feedback} type="button" onClick={()=>{
      if (!commerceAnalyticsAllowed()) return;
      setAnswered(true);
      trackCommerceEvent('report_feedback_submitted',{plan,feedback});
    }} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-teal-50">{label}</button>)}</div>}
  </section>;
}

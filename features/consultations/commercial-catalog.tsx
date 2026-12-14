'use client';

import { useEffect, useState } from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { VehiclePreview } from './vehicle-preview';
import { paidPlans } from './commercial-coverage';
import { GuestOrderForm } from './guest-orders';
import { OwnerLookupForm } from './owner-lookup-form';

async function publicConfig(path: string, signal: AbortSignal) {
  return fetch(path, { cache: 'no-store', redirect: 'error', signal })
    .then(response => response.ok ? response.json() : null)
    .catch(() => null);
}

export function CommercialCatalog() {
  const [siteKey, setSiteKey] = useState<string | null>();
  const [legacy, setLegacy] = useState(false);
  useEffect(() => {
    const request = new AbortController();
    void publicConfig('/api/capabilities', request.signal).then(capabilities => {
      if (request.signal.aborted) return;
      setLegacy(capabilities?.commercialV2 === false);
      const preview = capabilities?.freePreview;
      setSiteKey(preview?.available === true && typeof preview.turnstileSiteKey === 'string' && preview.turnstileSiteKey
        ? preview.turnstileSiteKey : null);
    });
    return () => request.abort();
  }, []);

  if (legacy) return <GuestOrderForm inline fallback={<OwnerLookupForm publicLookup inline />} />;

  return <div className="space-y-5">
    {siteKey ? <VehiclePreview siteKey={siteKey} reportCatalog /> : <p role="status">
      {siteKey === undefined ? 'Verificando disponibilidade…' : 'A identificação gratuita está temporariamente indisponível.'}
    </p>}
    <section aria-labelledby="planos" className="space-y-3">
      <h2 id="planos" className="text-2xl font-bold">Planos de consulta</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <Card className="space-y-2">
          <h3 className="text-lg font-bold">Gratuito · R$ 0,00</h3>
          <p className="text-sm text-slate-600">Placa, marca, modelo e anos de fabricação e modelo, conforme os dados disponíveis.</p>
        </Card>
        {paidPlans.map(plan => <Card key={plan.code} className="flex flex-col items-start gap-2">
          <h3 id={plan.headingId} tabIndex={-1} className="scroll-mt-6 text-lg font-bold">{plan.name}</h3>
          <p className="grow text-sm text-slate-600">{plan.description} A composição ainda está em validação.</p>
          <p className="text-sm font-semibold">Temporariamente indisponível</p>
          <Button type="button" disabled variant="secondary" className="whitespace-normal text-left">
            Desbloquear relatório {plan.name}
          </Button>
        </Card>)}
      </div>
    </section>
  </div>;
}

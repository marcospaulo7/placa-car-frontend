'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { commercialResponseError, lookupUnavailableMessage } from './commercial-response';
import { VehicleSummary, type Vehicle } from './vehicle-summary';

export function OwnerLookupForm() {
  const previous = useRef<{ plate: string; key: string } | null>(null);
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);

  async function consult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const data = new FormData(event.currentTarget);
    const token = String(data.get('token')).trim();
    const plate = String(data.get('plate')).toUpperCase().replace(/[\s-]/g, '');
    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate)) {
      setMessage('Informe uma placa válida no formato brasileiro.');
      return;
    }
    if (!/^[a-f0-9]{64}$/.test(token)) {
      setMessage('Informe o código de acesso configurado no backend.');
      return;
    }

    pending.current = true;
    setBusy(true);
    setVehicle(null);
    setMessage('Consultando a placa.');
    try {
      if (previous.current?.plate !== plate) previous.current = { plate, key: crypto.randomUUID() };
      const response = await fetch('/api/consultations', {
        method: 'POST',
        cache: 'no-store',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(previous.current),
      });
      const result = await response.json();
      if (response.status === 403) {
        setMessage('Acesso negado. Confira o código de acesso.');
      } else if (!response.ok) {
        setMessage(commercialResponseError('lookup', response.status, result).message);
      } else if (result.status === 'ready' && result.vehicle) {
        setVehicle({ ...result.vehicle, market: result.market });
        setMessage('Consulta concluída.');
      } else {
        setMessage('Consulta em processamento. Você pode verificar novamente com a mesma placa.');
      }
    } catch {
      setMessage(lookupUnavailableMessage);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <Card>
        <form method="post" className="grid gap-3" onSubmit={consult}>
          <label htmlFor="owner-token">Código de acesso</label>
          <Input id="owner-token" name="token" type="password" autoComplete="off" required maxLength={64} disabled={busy} />
          <label htmlFor="owner-plate">Placa</label>
          <Input id="owner-plate" name="plate" autoComplete="off" autoCapitalize="characters" required maxLength={8} disabled={busy} />
          <Button className="justify-self-start" disabled={busy}>Consultar placa</Button>
        </form>
      </Card>
      <p role="status">{message}</p>
      {vehicle && <VehicleSummary vehicle={vehicle} />}
    </>
  );
}

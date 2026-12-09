import type { FormEventHandler } from 'react';
import { Search } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

type PlateFormProps = {
  plate: string;
  busy: boolean;
  lookingUp: boolean;
  onPlateChange: (plate: string) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
};

export function PlateForm({ plate, busy, lookingUp, onPlateChange, onSubmit }: PlateFormProps) {
  return (
    <form onSubmit={onSubmit} className="grid max-w-lg gap-2">
      <label htmlFor="plate" className="text-sm font-semibold">Placa do veículo</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="plate" name="plate" required pattern="[A-Z]{3}[0-9][A-Z0-9][0-9]{2}"
          maxLength={8} autoComplete="off" autoCapitalize="characters" spellCheck={false}
          disabled={busy} value={plate} placeholder="ABC1D23"
          className="font-mono font-semibold tracking-widest"
          onChange={(event) => {
            onPlateChange(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7));
          }}
        />
        <Button type="submit" disabled={busy} className="shrink-0">
          <Search size={17} aria-hidden="true" /> {lookingUp ? 'Consultando…' : 'Consultar grátis'}
        </Button>
      </div>
    </form>
  );
}

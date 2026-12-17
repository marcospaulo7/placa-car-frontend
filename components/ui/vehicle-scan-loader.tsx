import { CarFront } from 'lucide-react';

export function VehicleScanLoader() {
  return <div role="status" className="motion-enter absolute inset-0 flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 px-3 text-sm font-semibold text-brand-900">
    <span aria-hidden="true" className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-brand-900 text-mint">
      <CarFront size={23} />
      <span className="motion-scan-beam absolute inset-y-1 w-px bg-mint shadow-[0_0_7px_#9ee8d5]" />
    </span>
    Consultando a placa…
  </div>;
}

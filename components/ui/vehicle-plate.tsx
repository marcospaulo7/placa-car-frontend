import type { ComponentProps, ReactNode } from 'react';
import { Input } from './input';

function PlateFrame({ children }: { children: ReactNode }) {
  return (
    <div className="w-full max-w-64 overflow-hidden rounded-xl border-2 border-brand-900 bg-white text-brand-900 focus-within:ring-2 focus-within:ring-brand-600 focus-within:ring-offset-2">
      <span aria-hidden="true" className="block bg-[#1d4e9e] py-1 text-center text-xs font-bold tracking-[0.25em] text-white">BRASIL</span>
      {children}
    </div>
  );
}

const plateText = 'px-2 py-2 text-center font-mono text-2xl font-bold tracking-[0.16em] uppercase sm:text-3xl';

export function PlateInput(props: Omit<ComponentProps<typeof Input>, 'className'>) {
  return <PlateFrame>
    <Input {...props} className={plateText + ' h-auto rounded-none border-0 shadow-none outline-none focus-visible:ring-0'} />
  </PlateFrame>;
}

export function VehiclePlate({ plate }: { plate: string }) {
  return <PlateFrame><span className={'block ' + plateText}>{plate}</span></PlateFrame>;
}

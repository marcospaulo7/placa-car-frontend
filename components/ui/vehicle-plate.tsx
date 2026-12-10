import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Input } from './input';

function PlateFrame({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("w-full overflow-hidden rounded-[10px] border-2 border-brand-900 bg-white text-brand-900 focus-within:ring-2 focus-within:ring-brand-600 focus-within:ring-offset-2", !wide && "max-w-64")}>
      <span aria-hidden="true" className="block bg-[#1d4e9e] py-1 text-center text-xs font-bold tracking-[0.25em] text-white">BRASIL</span>
      {children}
    </div>
  );
}

const plateText = 'px-2 py-2 text-center font-mono text-2xl font-bold tracking-[0.16em] uppercase sm:text-3xl';

export function PlateInput({ wide, ...props }: Omit<ComponentProps<typeof Input>, 'className'> & { wide?: boolean }) {
  return <PlateFrame wide={wide}>
    <Input {...props} className={cn(plateText, 'h-auto rounded-none border-0 shadow-none outline-none focus-visible:ring-0', wide && 'min-h-16 text-3xl placeholder:text-slate-500 sm:text-4xl')} />
  </PlateFrame>;
}

export function VehiclePlate({ plate }: { plate: string }) {
  return <PlateFrame><span className={'block ' + plateText}>{plate}</span></PlateFrame>;
}

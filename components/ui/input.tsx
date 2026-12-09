import type {ComponentProps} from 'react';
import {cn} from '../../lib/utils';
export function Input({className,...props}:ComponentProps<'input'>){return <input className={cn('w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-brand-700 disabled:opacity-50',className)} {...props}/>;}

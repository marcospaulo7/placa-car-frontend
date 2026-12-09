import type {ComponentProps} from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva,type VariantProps} from 'class-variance-authority';
import {cn} from '../../lib/utils';
const variants=cva('inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50',{variants:{variant:{primary:'bg-[#087f83] text-white hover:bg-[#06676b]',secondary:'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50',ghost:'text-slate-700 hover:bg-slate-100'}},defaultVariants:{variant:'primary'}});
export function Button({className,variant,asChild=false,...props}:ComponentProps<'button'>&VariantProps<typeof variants>&{asChild?:boolean}){const Comp=asChild?Slot:'button';return <Comp className={cn(variants({variant}),className)} {...props}/>;}

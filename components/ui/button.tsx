import type {ComponentProps} from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva,type VariantProps} from 'class-variance-authority';
import {cn} from '../../lib/utils';
const variants=cva('motion-action inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60',{variants:{variant:{primary:'bg-brand-600 text-white hover:bg-brand-700',secondary:'border border-slate-200 bg-white text-slate-900 hover:bg-slate-50',ghost:'text-slate-700 hover:bg-slate-100'}},defaultVariants:{variant:'primary'}});
export function Button({className,variant,asChild=false,...props}:ComponentProps<'button'>&VariantProps<typeof variants>&{asChild?:boolean}){const Comp=asChild?Slot:'button';return <Comp className={cn(variants({variant}),className)} {...props}/>;}

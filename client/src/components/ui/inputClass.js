import { cn } from '../../lib/cn'

/** Shared text-input styling; red border + ring when `error` is set. */
export const inputClass = (error) =>
  cn(
    'block h-11 w-full rounded-xl border bg-white px-3.5 text-base text-slate-900 sm:text-sm shadow-xs transition placeholder:text-slate-400',
    'focus:outline-none focus:ring-4',
    error
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
      : 'border-slate-200 focus:border-brand-400 focus:ring-brand-100',
  )

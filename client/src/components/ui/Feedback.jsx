import { AlertTriangle, RotateCw } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button } from './Button'

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-xl bg-slate-200/70', className)} aria-hidden />
}

/** Friendly "nothing here yet": an icon in a tinted circle, one sentence, an optional action. */
export function EmptyState({ icon: Icon, title, children, action, compact = false }) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'gap-2 py-6' : 'gap-3 py-12')}>
      {Icon && (
        <div className={cn('grid place-items-center rounded-2xl bg-brand-50 text-brand-500', compact ? 'size-11' : 'size-14')}>
          <Icon className={compact ? 'size-5' : 'size-7'} aria-hidden />
        </div>
      )}
      <p className="font-display text-base font-semibold text-slate-900">{title}</p>
      {children && <p className="max-w-xs text-sm text-slate-500">{children}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="card flex flex-col items-center gap-3 p-8 text-center">
      <div className="grid size-12 place-items-center rounded-2xl bg-rose-50 text-rose-500">
        <AlertTriangle className="size-6" aria-hidden />
      </div>
      <p className="font-semibold text-slate-900">We couldn’t load this</p>
      <p className="text-sm text-slate-500">{error?.message}</p>
      {/* Retrying only helps for network/server errors, not for "not found" or "forbidden". */}
      {onRetry && !(error?.status >= 400 && error?.status < 500) && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCw className="size-4" /> Try again
        </Button>
      )}
    </div>
  )
}

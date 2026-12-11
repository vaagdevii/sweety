import { bandOf, SLOT_BY_KEY } from '../../lib/constants'
import { cn } from '../../lib/cn'

/** Band label with colour AND text, so meaning never depends on colour alone. */
export function BandPill({ value, className }) {
  const band = bandOf(value)
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold', band.pill, className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {band.label}
    </span>
  )
}

export function SlotIcon({ slot, size = 'md' }) {
  const meta = SLOT_BY_KEY[slot]
  const Icon = meta.icon
  return (
    <span className={cn('grid shrink-0 place-items-center rounded-xl ring-1', meta.tint, size === 'sm' ? 'size-8' : 'size-11')}>
      <Icon className={size === 'sm' ? 'size-4' : 'size-5'} aria-hidden />
    </span>
  )
}

/**
 * Where a value sits on a 40–300 scale, with the 70–180 target zone shaded.
 * Purely visual (aria-hidden); the number and BandPill carry the meaning.
 */
export function RangeBar({ value }) {
  const [min, max] = [40, 300]
  const pct = (v) => ((Math.min(Math.max(v, min), max) - min) / (max - min)) * 100
  return (
    <div className="relative h-1.5 w-full rounded-full bg-slate-100" aria-hidden>
      <div className="absolute inset-y-0 rounded-full bg-emerald-100" style={{ left: `${pct(70)}%`, right: `${100 - pct(180)}%` }} />
      <div
        className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
        style={{ left: `${pct(value)}%`, backgroundColor: bandOf(value).color }}
      />
    </div>
  )
}

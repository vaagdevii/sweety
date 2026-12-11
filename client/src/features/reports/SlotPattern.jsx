import { CheckCircle2, Clock } from 'lucide-react'
import { bandOf, SLOT_BY_KEY, TARGET } from '../../lib/constants'
import { SlotIcon } from '../../components/ui/Glucose'
import { slotPattern } from './insights'

const MIN = 40
const MAX = 300
const pct = (v) => ((Math.min(Math.max(v, MIN), MAX) - MIN) / (MAX - MIN)) * 100

/** Average per time of day on a simple scale with the target zone shaded, plus a one-line takeaway. */
export function SlotPattern({ points }) {
  const { rows, toughest } = slotPattern(points)

  return (
    <div>
      {toughest ? (
        <p className="mb-5 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm text-rose-900">
          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <strong>{SLOT_BY_KEY[toughest.slot].label}</strong> runs {toughest.average > TARGET.high ? 'highest' : 'lowest'}, averaging{' '}
            <strong className="tabular">{toughest.average} mg/dl</strong>.
          </span>
        </p>
      ) : (
        <p className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
          <CheckCircle2 className="size-4 shrink-0" aria-hidden /> Every time of day is averaging in the target range.
        </p>
      )}

      <ul className="space-y-4">
        {rows.map((r) => (
          <li key={r.slot} className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
            <SlotIcon slot={r.slot} size="sm" />
            <div>
              <p className="mb-1.5 text-sm font-medium text-slate-700">{SLOT_BY_KEY[r.slot].label}</p>
              <div className="relative h-2.5 rounded-full bg-slate-100" aria-hidden>
                <div
                  className="absolute inset-y-0 rounded-full bg-emerald-100"
                  style={{ left: `${pct(TARGET.low)}%`, right: `${100 - pct(TARGET.high)}%` }}
                />
                {r.average !== null && (
                  <div
                    className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                    style={{ left: `${pct(r.average)}%`, backgroundColor: bandOf(r.average).color }}
                  />
                )}
              </div>
            </div>
            <p className="w-20 text-right font-display font-bold text-slate-900 tabular">
              {r.average ?? '—'}
              {r.average !== null && <span className="ml-1 text-xs font-medium text-slate-400">avg</span>}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-slate-400">Green zone = target range {TARGET.low}–{TARGET.high} mg/dl.</p>
    </div>
  )
}

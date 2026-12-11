import { BANDS } from '../../lib/constants'
import { formatDate, todayIso } from '../../lib/dates'
import { cn } from '../../lib/cn'
import { monthDays } from './insights'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SOFT = { low: 'bg-amber-100 text-amber-900', in_range: 'bg-emerald-100 text-emerald-900', high: 'bg-rose-100 text-rose-900' }

/**
 * "Your month in colours": each day is tinted by its average (low / in range / high), with one
 * pip per reading. Tapping a day opens it in the daily report above.
 */
export function MonthCalendar({ month, points, selected, onSelect }) {
  const days = monthDays(month, points)
  const today = todayIso()
  const lead = (new Date(`${month}-01T00:00:00Z`).getUTCDay() + 6) % 7 // Monday-first offset

  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:gap-1.5" aria-hidden>
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-1.5" role="grid" aria-label={formatDate(`${month}-01`, 'MMMM yyyy')}>
        {Array.from({ length: lead }, (_, i) => (
          <span key={`pad-${i}`} aria-hidden />
        ))}
        {days.map((d) => {
          const future = d.date > today
          const label = d.count
            ? `${formatDate(d.date, 'd MMMM')}: average ${d.average} mg/dl, ${d.band.label.toLowerCase()}, ${d.count} reading${d.count > 1 ? 's' : ''}`
            : `${formatDate(d.date, 'd MMMM')}: no readings`
          return (
            <button
              key={d.date}
              type="button"
              disabled={future}
              onClick={() => onSelect(d.date)}
              aria-label={label}
              aria-pressed={d.date === selected}
              title={label}
              className={cn(
                'flex aspect-square flex-col items-center justify-center gap-1 rounded-xl text-sm font-semibold transition',
                d.band ? SOFT[d.band.key] : 'bg-slate-50 text-slate-400',
                !future && 'hover:scale-105 hover:shadow-sm',
                future && 'cursor-default opacity-40',
                d.date === selected && 'ring-2 ring-brand-500 ring-offset-2',
              )}
            >
              <span className="tabular">{d.day}</span>
              <span className="flex gap-0.5" aria-hidden>
                {Array.from({ length: 4 }, (_, i) => (
                  <span key={i} className={cn('size-1 rounded-full', i < d.count ? 'bg-current opacity-70' : 'bg-current opacity-15')} />
                ))}
              </span>
            </button>
          )
        })}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        {Object.values(BANDS).map((b) => (
          <li key={b.key} className="flex items-center gap-1.5">
            <span className={cn('size-3 rounded', SOFT[b.key])} aria-hidden /> {b.label} day
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded bg-slate-100" aria-hidden /> No readings
        </li>
        <li>● = readings logged</li>
      </ul>
    </div>
  )
}

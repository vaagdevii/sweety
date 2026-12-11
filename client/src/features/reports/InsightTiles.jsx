import { CalendarCheck2, Droplets, Flame } from 'lucide-react'
import { Skeleton } from '../../components/ui/Feedback'

function Tile({ icon: Icon, tint, title, value, unit, children }) {
  return (
    <div className="card flex gap-4 p-5">
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tint}`}>
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="font-display text-3xl font-extrabold text-slate-900 tabular">
          {value}
          {unit && <span className="ml-1 text-base font-semibold text-slate-400">{unit}</span>}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">{children}</p>
      </div>
    </div>
  )
}

/** Estimated A1c, the logging streak and how many days were logged recently. */
export function InsightTiles({ insights }) {
  if (!insights) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}
      </div>
    )
  }
  const { estimatedA1c: a1c, streak, logging } = insights
  const daysToGo = Math.max(0, a1c.minDays - a1c.days)

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Tile icon={Droplets} tint="bg-brand-50 text-brand-600" title="Estimated A1c" value={a1c.value ?? '—'} unit={a1c.value ? '%' : null}>
        {a1c.value
          ? `From a 90-day average of ${a1c.average90} mg/dl (${a1c.readings} readings). A rough guide only — your lab HbA1c test is the real measure.`
          : `Needs readings on ${daysToGo} more day${daysToGo === 1 ? '' : 's'} to estimate (at least ${a1c.minDays} days in the last 90).`}
      </Tile>
      <Tile icon={Flame} tint="bg-orange-50 text-orange-500" title="Full-day streak" value={streak.completeDays} unit={streak.completeDays === 1 ? 'day' : 'days'}>
        {streak.completeDays
          ? 'In a row with all 4 readings logged. Keep it going!'
          : 'Log all 4 readings in a day to start a streak.'}
      </Tile>
      <Tile icon={CalendarCheck2} tint="bg-sky-50 text-sky-600" title="Days logged" value={logging.daysLogged} unit={`/ ${logging.ofDays}`}>
        Days with at least one reading in the last {logging.ofDays} days.
      </Tile>
    </div>
  )
}

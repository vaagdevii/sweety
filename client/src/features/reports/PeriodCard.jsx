import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { bandOf } from '../../lib/constants'
import { formatRange } from '../../lib/dates'
import { cn } from '../../lib/cn'
import { EmptyState } from '../../components/ui/Feedback'
import { Gauge } from './Gauge'

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, same: Minus }

/** A period report (month to date / last month): gauge for the average + highest, lowest, count. */
export function PeriodCard({ title, icon: Icon, period, comparison, emptyText }) {
  const { range, stats } = period
  const band = stats.count ? bandOf(stats.average) : null
  const TrendIcon = comparison && TREND_ICON[comparison.direction]

  return (
    <section className="card flex flex-col p-5" aria-label={`${title} report`}>
      <header className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-base font-bold">{title}</h2>
          <p className="text-xs text-slate-500 tabular">{formatRange(range)}</p>
        </div>
      </header>

      {!stats.count ? (
        <EmptyState compact icon={Icon} title="No readings yet">
          {emptyText}
        </EmptyState>
      ) : (
        <>
          <div className="mt-4 flex flex-col items-center">
            <Gauge value={stats.average} />
            <p className="-mt-1 text-xs font-medium text-slate-500">Average</p>
            <p className="font-display text-4xl font-extrabold text-slate-900 tabular">
              {stats.average.toFixed(1)} <span className="text-base font-medium text-slate-400">mg/dl</span>
            </p>
            <span className={cn('mt-1 rounded-full px-2.5 py-1 text-xs font-semibold', band.pill)}>{band.label} on average</span>
            {comparison && (
              <p className="mt-3 inline-flex items-center gap-1 text-sm text-slate-600">
                <TrendIcon className="size-4" aria-hidden /> {comparison.text}
              </p>
            )}
          </div>
          <dl className="mt-5 grid grid-cols-3 divide-x divide-slate-100 rounded-xl bg-slate-50 py-3 text-center ring-1 ring-slate-100">
            <div>
              <dt className="text-xs text-slate-500">Highest</dt>
              <dd className="font-display text-lg font-bold text-slate-900 tabular">{stats.highest}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Lowest</dt>
              <dd className="font-display text-lg font-bold text-slate-900 tabular">{stats.lowest}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Readings</dt>
              <dd className="font-display text-lg font-bold text-slate-900 tabular">{stats.count}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  )
}

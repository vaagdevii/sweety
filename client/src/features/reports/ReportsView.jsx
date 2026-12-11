import { lazy, Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CalendarClock, CalendarDays, CalendarRange, LineChart } from 'lucide-react'
import { BANDS, SLOT_BY_KEY } from '../../lib/constants'
import { formatDate, monthOf } from '../../lib/dates'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { BandPill, SlotIcon } from '../../components/ui/Glucose'
import { ReportCard } from './ReportCard'
import { TimeInRange } from './TimeInRange'

const TrendChart = lazy(() => import('./TrendChart'))

/**
 * The three reports + monthly trend for one person and one selected date.
 * Shared by the patient's Reports page and the doctor's read-only patient view; the caller
 * passes how to fetch (`fetchers`) and a cache key prefix.
 */
export function ReportsView({ date, keyPrefix, fetchers }) {
  const month = monthOf(date)
  const report = useQuery({ queryKey: [...keyPrefix, 'summary', date], queryFn: () => fetchers.summary(date) })
  const trend = useQuery({ queryKey: [...keyPrefix, 'trend', month], queryFn: () => fetchers.trend(month) })

  if (report.isError) return <ErrorState error={report.error} onRetry={report.refetch} />

  return (
    <div className="space-y-6">
      {report.isPending ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-4">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-72" />)}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] items-start gap-4">
          <ReportCard index={0} title="Daily" icon={CalendarDays} range={report.data.daily.range} stats={report.data.daily.stats} emptyHint="Nothing logged on this day.">
            <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4" aria-label="Readings on this day">
              {report.data.daily.readings.map((r) => (
                <li key={r.id} className="flex items-center gap-3">
                  <SlotIcon slot={r.slot} size="sm" />
                  <span className="text-sm font-medium text-slate-700">{SLOT_BY_KEY[r.slot].label}</span>
                  <span className="ml-auto font-display font-bold text-slate-900 tabular">{r.value}</span>
                  <BandPill value={r.value} />
                </li>
              ))}
            </ul>
          </ReportCard>
          <ReportCard index={1} title="Month to date" icon={CalendarClock} range={report.data.monthToDate.range} stats={report.data.monthToDate.stats} emptyHint="No readings so far this month." />
          <ReportCard index={2} title="Last month" icon={CalendarRange} range={report.data.monthly.range} stats={report.data.monthly.stats} emptyHint="No readings in the previous month." />
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[1fr_20rem]" aria-label="Monthly trend">
        <div className="card p-5">
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Trend · {formatDate(`${month}-01`, 'MMMM yyyy')}</h2>
              <p className="text-xs text-slate-500">Each dot is a reading; the line is the daily average.</p>
            </div>
            <ul className="flex flex-wrap gap-3 text-xs text-slate-500">
              {Object.values(BANDS).map((b) => (
                <li key={b.key} className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ backgroundColor: b.color }} aria-hidden /> {b.label}
                </li>
              ))}
              <li className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded bg-brand-600" aria-hidden /> Average
              </li>
            </ul>
          </header>
          {trend.isPending ? (
            <Skeleton className="h-72" />
          ) : trend.isError ? (
            <ErrorState error={trend.error} onRetry={trend.refetch} />
          ) : trend.data.points.length === 0 ? (
            <EmptyState icon={LineChart} title="No readings this month">
              The chart fills in as readings are logged.
            </EmptyState>
          ) : (
            <Suspense fallback={<Skeleton className="h-72" />}>
              <TrendChart month={month} points={trend.data.points} />
            </Suspense>
          )}
        </div>
        <div className="card p-5">
          <h2 className="text-base font-bold">Time in range</h2>
          <p className="mb-5 text-xs text-slate-500">{formatDate(`${month}-01`, 'MMMM yyyy')}</p>
          {trend.isPending ? <Skeleton className="h-56" /> : trend.data && <TimeInRange bands={trend.data.bands} />}
        </div>
      </section>
    </div>
  )
}

import { lazy, Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CalendarClock, CalendarRange, LineChart } from 'lucide-react'
import { formatDate, monthOf } from '../../lib/dates'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { DayStory } from './DayStory'
import { PeriodCard } from './PeriodCard'
import { MonthCalendar } from './MonthCalendar'
import { TimeInRange } from './TimeInRange'
import { LearnCards } from './LearnCards'
import { compareMonths } from './insights'

// Recharts is only downloaded when the chart is shown.
const MonthJourneyChart = lazy(() => import('./MonthJourneyChart'))

function Panel({ title, subtitle, children, className }) {
  return (
    <section className={`card p-4 sm:p-5 ${className ?? ''}`} aria-label={title}>
      <h2 className="text-base font-bold">{title}</h2>
      {subtitle && <p className="mb-5 text-xs text-slate-500">{subtitle}</p>}
      {children}
    </section>
  )
}

/**
 * Patient-friendly reports for one person and one selected date, top to bottom:
 *   1. the day as a story          (daily report)
 *   2. month so far vs last month  (month-to-date + monthly reports)
 *   3. the month at a glance (line over coloured zones)
 *   4. the month in colours and time in range
 *   5. "Good to know" articles from MedlinePlus, chosen from the readings
 * Shared by the patient's Reports page and the doctor's read-only view (`fetchers` + `keyPrefix`).
 */
export function ReportsView({ date, onDateChange, keyPrefix, fetchers }) {
  const month = monthOf(date)
  const monthName = formatDate(`${month}-01`, 'MMMM yyyy')
  const report = useQuery({ queryKey: [...keyPrefix, 'summary', date], queryFn: () => fetchers.summary(date) })
  const trend = useQuery({ queryKey: [...keyPrefix, 'trend', month], queryFn: () => fetchers.trend(month) })

  // Picking a day in the calendar shows it in the day story at the top of the page.
  const showDay = (day) => {
    onDateChange(day)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (report.isError) return <ErrorState error={report.error} onRetry={report.refetch} />
  const points = trend.data?.points ?? []

  return (
    <div className="space-y-6">
      {report.isPending ? <Skeleton className="h-72" /> : <DayStory report={report.data} />}

      <div className="grid gap-4 md:grid-cols-2">
        {report.isPending ? (
          [0, 1].map((i) => <Skeleton key={i} className="h-96" />)
        ) : (
          <>
            <PeriodCard
              title="This month so far"
              icon={CalendarClock}
              period={report.data.monthToDate}
              comparison={compareMonths(report.data.monthToDate.stats, report.data.monthly.stats)}
              emptyText="No readings so far this month."
            />
            <PeriodCard title="Last month" icon={CalendarRange} period={report.data.monthly} emptyText="No readings in the previous month." />
          </>
        )}
      </div>

      {points.length > 0 && (
        <Panel title={`Your month at a glance · ${monthName}`}>
          <div className="mt-3">
            <Suspense fallback={<Skeleton className="h-72" />}>
              <MonthJourneyChart month={month} points={points} />
            </Suspense>
          </div>
        </Panel>
      )}

      {trend.isError ? (
        <ErrorState error={trend.error} onRetry={trend.refetch} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr] [&>*]:min-w-0">
          <Panel title={`Your month in colours · ${monthName}`} subtitle="Each day is coloured by its average. Tap a day to see it above.">
            {trend.isPending ? <Skeleton className="h-80" /> : <MonthCalendar month={month} points={points} selected={date} onSelect={showDay} />}
          </Panel>
          <Panel title="Time in range" subtitle={`Share of readings in each zone · ${monthName}`}>
            {trend.isPending ? <Skeleton className="h-64" /> : points.length ? <TimeInRange bands={trend.data.bands} /> : (
              <EmptyState compact icon={LineChart} title="No readings this month" />
            )}
          </Panel>
        </div>
      )}

      {points.length > 0 && <LearnCards points={points} />}
    </div>
  )
}

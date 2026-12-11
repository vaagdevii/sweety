import { motion } from 'framer-motion'
import { AlertTriangle, CalendarDays, Sparkles, ThumbsUp, TrendingUp } from 'lucide-react'
import { bandOf, SLOTS } from '../../lib/constants'
import { formatDate } from '../../lib/dates'
import { cn } from '../../lib/cn'
import { EmptyState } from '../../components/ui/Feedback'
import { dayVerdict } from './insights'

const TONES = {
  great: { icon: Sparkles, box: 'from-emerald-50 to-white ring-emerald-100', badge: 'bg-emerald-600 text-white' },
  good: { icon: ThumbsUp, box: 'from-emerald-50/70 to-white ring-emerald-100', badge: 'bg-emerald-600 text-white' },
  high: { icon: TrendingUp, box: 'from-rose-50 to-white ring-rose-100', badge: 'bg-rose-600 text-white' },
  low: { icon: AlertTriangle, box: 'from-amber-50 to-white ring-amber-100', badge: 'bg-amber-500 text-white' },
}

function Fact({ label, value, unit = 'mg/dl' }) {
  return (
    <div className="rounded-xl bg-white/80 px-3 py-2 ring-1 ring-slate-200/70">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-1 font-display text-lg font-bold text-slate-900 tabular">
        {value}
        {unit && <span className="text-xs font-medium text-slate-400">{unit}</span>}
      </dd>
    </div>
  )
}

/**
 * The daily report as a story: a verdict, a plain-language explanation, the day drawn as a
 * sunrise → night timeline, and the required highest / lowest / average / count.
 */
export function DayStory({ report }) {
  const { range, stats, readings } = report.daily
  const verdict = dayVerdict(readings)
  const bySlot = Object.fromEntries(readings.map((r) => [r.slot, r]))

  if (!verdict) {
    return (
      <section className="card p-6" aria-label="Daily report">
        <EmptyState icon={CalendarDays} title={`Nothing logged on ${formatDate(range.from, 'EEE, d MMM')}`}>
          Log a reading from the Today page and your day’s story will appear here.
        </EmptyState>
      </section>
    )
  }

  const tone = TONES[verdict.tone]
  const Icon = tone.icon

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('overflow-hidden rounded-3xl bg-gradient-to-br p-6 shadow-(--shadow-card) ring-1 sm:p-8', tone.box)}
      aria-label="Daily report"
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center [&>*]:min-w-0">
        <div>
          <p className="text-sm font-medium text-slate-500">{formatDate(range.from, 'EEEE, d MMMM')}</p>
          <h2 className="mt-2 flex items-center gap-3 text-3xl font-extrabold">
            <span className={cn('grid size-11 place-items-center rounded-2xl', tone.badge)}>
              <Icon className="size-6" aria-hidden />
            </span>
            {verdict.title}
          </h2>
          <div className="mt-4 space-y-1 text-slate-600">
            {verdict.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Fact label="Average" value={stats.average.toFixed(1)} />
            <Fact label="Highest" value={stats.highest} />
            <Fact label="Lowest" value={stats.lowest} />
            <Fact label="Readings" value={`${stats.count}/4`} unit={null} />
          </dl>
        </div>

        {/* The day as a journey: one stop per slot, coloured by band */}
        <ol className="relative grid grid-cols-4 gap-1 sm:gap-2" aria-label="Readings through the day">
          <span className="absolute inset-x-[12.5%] top-6 h-0.5 bg-slate-200 sm:top-9" aria-hidden />
          {SLOTS.map(({ key, short, icon: SlotIcon }) => {
            const reading = bySlot[key]
            const band = reading && bandOf(reading.value)
            return (
              <li key={key} className="relative flex flex-col items-center gap-2 text-center">
                <span
                  className={cn(
                    'relative grid size-12 place-items-center rounded-full border-[3px] bg-white font-display text-sm font-extrabold tabular shadow-sm sm:size-[72px] sm:border-4 sm:text-xl',
                    !reading && 'border-dashed border-slate-200 text-slate-300',
                  )}
                  style={reading ? { borderColor: band.color, color: '#0f172a' } : undefined}
                >
                  {reading ? reading.value : '—'}
                </span>
                <span className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-slate-600 sm:flex-row sm:gap-1 sm:text-xs">
                  <SlotIcon className="size-3.5" aria-hidden /> {short}
                </span>
                <span className={cn('whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-semibold sm:px-2 sm:text-[11px]', reading ? band.pill : 'bg-slate-100 text-slate-400')}>
                  {reading ? band.label : 'Not logged'}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </motion.section>
  )
}

import { motion } from 'framer-motion'
import { ArrowDown, ArrowUp, Hash, Sigma } from 'lucide-react'
import { bandOf } from '../../lib/constants'
import { formatRange } from '../../lib/dates'
import { cn } from '../../lib/cn'
import { EmptyState } from '../../components/ui/Feedback'

function Stat({ icon: Icon, label, value, decimals = 0, unit = 'mg/dl', banded = true }) {
  const band = banded ? bandOf(value) : null
  return (
    <div className="rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-100">
      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Icon className="size-3.5" aria-hidden /> {label}
      </p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-1.5 font-display text-2xl font-bold text-slate-900 tabular">
        {value.toFixed(decimals)}
        {unit && <span className="text-xs font-medium text-slate-400">{unit}</span>}
      </p>
      {band && (
        <p className={cn('mt-1 inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold', band.pill.split(' ')[1])}>
          <span className="size-1.5 rounded-full bg-current" aria-hidden /> {band.label}
        </p>
      )}
    </div>
  )
}

/** One report: title, date range, highest / lowest / average / count — or a friendly empty state. */
export function ReportCard({ title, icon: Icon, range, stats, emptyHint, children, index = 0 }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="card flex flex-col p-5"
      aria-label={`${title} report`}
    >
      <header className="mb-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-base font-bold">{title}</h2>
          <p className="text-xs text-slate-500 tabular">{formatRange(range)}</p>
        </div>
      </header>

      {stats.count === 0 ? (
        <EmptyState compact icon={Icon} title="No readings yet">
          {emptyHint}
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            <Stat icon={ArrowUp} label="Highest" value={stats.highest} />
            <Stat icon={ArrowDown} label="Lowest" value={stats.lowest} />
            <Stat icon={Sigma} label="Average" value={stats.average} decimals={1} />
            <Stat icon={Hash} label="Readings" value={stats.count} unit={null} banded={false} />
          </div>
          {children}
        </>
      )}
    </motion.section>
  )
}

import { Activity, Gauge, Target } from 'lucide-react'
import { bandOf, MAX_READINGS_PER_DAY, TARGET } from '../../lib/constants'

function ProgressRing({ count }) {
  const r = 22
  const c = 2 * Math.PI * r
  const done = count / MAX_READINGS_PER_DAY
  return (
    <svg viewBox="0 0 56 56" className="size-14 -rotate-90" aria-hidden>
      <circle cx="28" cy="28" r={r} fill="none" strokeWidth="6" className="stroke-brand-100" />
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - done)}
        className="stroke-brand-500 transition-[stroke-dashoffset] duration-700"
      />
    </svg>
  )
}

function Tile({ icon: Icon, label, value, unit, sub }) {
  return (
    <div className="card flex min-w-0 items-center gap-3 p-3 sm:p-4">
      <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-slate-50 text-slate-500 ring-1 ring-slate-100 sm:grid">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="flex flex-wrap items-baseline gap-x-1 font-display text-lg font-bold text-slate-900 tabular sm:text-xl">
          {value}
          {unit && <span className="text-xs font-medium text-slate-400">{unit}</span>}
        </p>
        {sub && <p className="hidden truncate text-xs text-slate-500 sm:block">{sub}</p>}
      </div>
    </div>
  )
}

/** Today at a glance: progress, average, time in range, highest. */
export function DaySummary({ readings }) {
  const values = readings.map((r) => r.value)
  const count = values.length
  const avg = count ? Math.round((values.reduce((a, b) => a + b, 0) / count) * 10) / 10 : null
  const inRange = count ? Math.round((values.filter((v) => bandOf(v).key === 'in_range').length / count) * 100) : null

  return (
    <section aria-label="Day summary" className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-4">
      <div className="card col-span-3 flex items-center gap-4 p-4 lg:col-span-1">
        <div className="relative">
          <ProgressRing count={count} />
          <span className="absolute inset-0 grid place-items-center font-display text-sm font-bold text-brand-700">
            {count}/{MAX_READINGS_PER_DAY}
          </span>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">Logged</p>
          <p className="whitespace-nowrap font-display text-lg font-bold text-slate-900">
            {count === MAX_READINGS_PER_DAY ? 'All done 🎉' : `${MAX_READINGS_PER_DAY - count} to go`}
          </p>
        </div>
      </div>
      <Tile icon={Activity} label="Average" value={avg ?? '—'} unit={avg && 'mg/dl'} />
      <Tile icon={Target} label="In range" value={inRange === null ? '—' : `${inRange}%`} sub={`${TARGET.low}–${TARGET.high} mg/dl`} />
      <Tile icon={Gauge} label="Highest" value={count ? Math.max(...values) : '—'} unit={count ? 'mg/dl' : null} />
    </section>
  )
}

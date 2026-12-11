import { BANDS } from '../../lib/constants'

/** Donut of low / in-range / high readings, drawn as plain SVG (no chart library needed). */
export function TimeInRange({ bands }) {
  const order = [BANDS.in_range, BANDS.high, BANDS.low]
  const total = order.reduce((sum, b) => sum + bands[b.key], 0)
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0)

  const r = 40
  const c = 2 * Math.PI * r
  let offset = 0
  const arcs = order.map((b) => {
    const len = total ? (bands[b.key] / total) * c : 0
    const arc = { key: b.key, color: b.color, len, offset }
    offset += len
    return arc
  })

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col">
      <div className="relative">
        <svg viewBox="0 0 100 100" className="size-40 -rotate-90" role="img" aria-label={`${pct(bands.in_range)}% of readings in range`}>
          <circle cx="50" cy="50" r={r} fill="none" strokeWidth="12" className="stroke-slate-100" />
          {arcs.map((a) => (
            <circle
              key={a.key}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={a.color}
              strokeWidth="12"
              strokeDasharray={`${a.len} ${c - a.len}`}
              strokeDashoffset={-a.offset}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <p className="font-display text-3xl font-extrabold text-slate-900 tabular">{pct(bands.in_range)}%</p>
          <p className="text-xs font-medium text-slate-500">in range</p>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {order.map((b) => (
          <li key={b.key} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: b.color }} aria-hidden />
            <span className="font-medium text-slate-700">{b.label}</span>
            <span className="text-xs text-slate-400">{b.hint}</span>
            <span className="ml-auto font-semibold text-slate-900 tabular">
              {bands[b.key]} <span className="font-normal text-slate-400">· {pct(bands[b.key])}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

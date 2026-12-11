import { useMemo } from 'react'
import {
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceArea,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { bandOf, SLOT_BY_KEY, TARGET } from '../../lib/constants'
import { daysInMonth, formatDate } from '../../lib/dates'

const AXIS = { fontSize: 12, fill: '#94a3b8' }

function ChartTooltip({ active, payload, month }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  const date = formatDate(`${month}-${String(p.day).padStart(2, '0')}`, 'EEE, d MMM')
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="text-xs text-slate-500">{date}</p>
      {p.slot ? (
        <p className="font-semibold text-slate-900">
          {SLOT_BY_KEY[p.slot].label}: {p.value} mg/dl <span className="font-normal text-slate-500">· {bandOf(p.value).label}</span>
        </p>
      ) : (
        <p className="font-semibold text-slate-900">Daily average: {p.avg} mg/dl</p>
      )}
    </div>
  )
}

/**
 * Month view: every reading as a dot coloured by band, the daily average as a line,
 * and the 70–180 target zone shaded. Loaded lazily, so Recharts only downloads here.
 */
export default function TrendChart({ month, points }) {
  const { dots, averages, yMax } = useMemo(() => {
    const byDay = new Map()
    const d = points.map((p) => {
      const day = Number(p.date.slice(8, 10))
      byDay.set(day, [...(byDay.get(day) ?? []), p.value])
      return { day, value: p.value, slot: p.slot }
    })
    const avg = [...byDay].map(([day, vals]) => ({ day, avg: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 }))
    const max = Math.max(250, ...points.map((p) => p.value))
    return { dots: d, averages: avg.sort((a, b) => a.day - b.day), yMax: Math.ceil((max + 20) / 50) * 50 }
  }, [points])

  const last = daysInMonth(month)
  const ticks = [1, 5, 10, 15, 20, 25, last].filter((t, i, arr) => t <= last && arr.indexOf(t) === i)

  return (
    <div className="h-72 w-full" role="img" aria-label={`Readings for ${formatDate(`${month}-01`, 'MMMM yyyy')}`}>
      <ResponsiveContainer>
        <ComposedChart margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="#f1f5f9" />
          <ReferenceArea y1={TARGET.low} y2={TARGET.high} fill="#10b981" fillOpacity={0.07} ifOverflow="extendDomain" />
          <XAxis dataKey="day" type="number" domain={[1, last]} ticks={ticks} tick={AXIS} axisLine={false} tickLine={false} allowDuplicatedCategory={false} />
          <YAxis domain={[40, yMax]} tick={AXIS} axisLine={false} tickLine={false} width={44} />
          <Tooltip content={<ChartTooltip month={month} />} cursor={{ stroke: '#cbd5e1', strokeDasharray: '4 4' }} />
          <Line data={averages} dataKey="avg" type="monotone" stroke="#7c3aed" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
          <Scatter data={dots} dataKey="value" isAnimationActive={false}>
            {dots.map((p, i) => (
              <Cell key={i} fill={bandOf(p.value).color} />
            ))}
          </Scatter>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

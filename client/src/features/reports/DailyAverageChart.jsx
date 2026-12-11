import { useMemo } from 'react'
import { Area, AreaChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { bandOf, TARGET } from '../../lib/constants'
import { daysInMonth, formatDate } from '../../lib/dates'
import { monthDays } from './insights'

const AXIS = { fontSize: 12, fill: '#94a3b8' }

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="text-xs text-slate-500">{formatDate(d.date, 'EEE, d MMM')}</p>
      <p className="font-semibold text-slate-900">
        {d.average} mg/dl · {bandOf(d.average).label}
      </p>
    </div>
  )
}

/** One simple line: the daily average across the month, over the shaded target zone. Loaded lazily. */
export default function DailyAverageChart({ month, points }) {
  const data = useMemo(() => monthDays(month, points).filter((d) => d.count), [month, points])
  const last = daysInMonth(month)
  const yMax = Math.ceil(Math.max(250, ...data.map((d) => d.average + 20)) / 50) * 50

  return (
    <div className="h-56 w-full" role="img" aria-label={`Daily average for ${formatDate(`${month}-01`, 'MMMM yyyy')}`}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id="avg-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7c3aed" stopOpacity={0.25} />
              <stop offset="1" stopColor="#7c3aed" stopOpacity={0} />
            </linearGradient>
          </defs>
          <ReferenceArea y1={TARGET.low} y2={TARGET.high} fill="#10b981" fillOpacity={0.08} />
          <XAxis dataKey="day" type="number" domain={[1, last]} ticks={[1, 8, 15, 22, last]} tick={AXIS} axisLine={false} tickLine={false} />
          {/* Ticks at the target-range edges, so the axis itself explains the green band */}
          <YAxis domain={[40, yMax]} ticks={[40, TARGET.low, TARGET.high, yMax]} tick={AXIS} axisLine={false} tickLine={false} width={44} />
          <Tooltip content={<Tip />} cursor={{ stroke: '#cbd5e1', strokeDasharray: '4 4' }} />
          <Area dataKey="average" type="monotone" stroke="#7c3aed" strokeWidth={2.5} fill="url(#avg-fill)" dot={{ r: 3, fill: '#7c3aed' }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

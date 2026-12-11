import { useMemo } from 'react'
import { Line, LineChart, ReferenceArea, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BANDS, bandOf, TARGET } from '../../lib/constants'
import { daysInMonth, formatDate } from '../../lib/dates'
import { monthDays, monthJourney } from './insights'

const FLOOR = 40
const AXIS = { fontSize: 12, fill: '#64748b' }

function ZoneDot({ cx, cy, payload }) {
  if (cx == null || cy == null) return null
  return <circle cx={cx} cy={cy} r={5} fill={bandOf(payload.average).color} stroke="#fff" strokeWidth={2} />
}

function DayTip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  const band = bandOf(d.average)
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="text-xs text-slate-500">{formatDate(d.date, 'EEE, d MMM')}</p>
      <p className="font-semibold text-slate-900 tabular">{d.average} mg/dl average</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
        <span className="size-2 rounded-full" style={{ backgroundColor: band.color }} aria-hidden />
        {band.label} · {d.count} reading{d.count > 1 ? 's' : ''}
      </p>
    </div>
  )
}

/** Small label pinned above / below the best and worst days. */
const Callout = (text, below) =>
  function CalloutLabel({ viewBox }) {
    const { x, y } = viewBox
    const dy = below ? 22 : -14
    return (
      <text x={x} y={y + dy} textAnchor="middle" fontSize={11} fontWeight={600} fill="#334155">
        {text}
      </text>
    )
  }

/**
 * "Your month at a glance": the daily average as one line over coloured zones
 * (amber = low, green = target, red = high), so a patient can see whether the line stays
 * in the green without reading any numbers. Recharts is loaded only when this renders.
 */
export default function MonthJourneyChart({ month, points }) {
  const days = useMemo(() => monthDays(month, points), [month, points])
  const journey = monthJourney(days)
  const data = days.filter((d) => d.count)
  const ceiling = Math.max(260, Math.ceil((Math.max(...data.map((d) => d.average)) + 30) / 20) * 20)
  const last = daysInMonth(month)
  const tickDate = (day) => formatDate(`${month}-${String(day).padStart(2, '0')}`, 'd MMM')

  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">
          <span className="size-2 rounded-full bg-emerald-500" aria-hidden />
          {journey.text}
        </span>
        <span className="text-xs text-slate-500">Each dot is one day’s average. Tap a dot for details.</span>
      </figcaption>

      <div className="h-64 w-full sm:h-72" role="img" aria-label={`Daily averages for ${formatDate(`${month}-01`, 'MMMM yyyy')}. ${journey.text}.`}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 24, right: 12, bottom: 4, left: -8 }}>
            {/* The zones are the story: low, target, high */}
            <ReferenceArea y1={FLOOR} y2={TARGET.low} fill={BANDS.low.color} fillOpacity={0.1} stroke="none" />
            <ReferenceArea y1={TARGET.low} y2={TARGET.high} fill={BANDS.in_range.color} fillOpacity={0.12} stroke="none" />
            <ReferenceArea y1={TARGET.high} y2={ceiling} fill={BANDS.high.color} fillOpacity={0.07} stroke="none" />

            <XAxis
              dataKey="day"
              type="number"
              domain={[1, last]}
              ticks={[1, Math.ceil(last / 2), last]}
              tickFormatter={tickDate}
              tick={AXIS}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[FLOOR, ceiling]}
              ticks={[TARGET.low, TARGET.high]}
              tick={AXIS}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip content={<DayTip />} cursor={{ stroke: '#cbd5e1', strokeDasharray: '4 4' }} />
            <Line
              dataKey="average"
              type="monotone"
              stroke="#7c3aed"
              strokeWidth={3}
              strokeLinecap="round"
              dot={<ZoneDot />}
              activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }}
              isAnimationActive={false}
            />
            {journey.logged > 1 && (
              <>
                <ReferenceDot x={journey.highest.day} y={journey.highest.average} r={0} label={Callout(`Highest ${journey.highest.average}`, false)} />
                <ReferenceDot x={journey.lowest.day} y={journey.lowest.average} r={0} label={Callout(`Lowest ${journey.lowest.average}`, true)} />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded" style={{ backgroundColor: BANDS.high.color, opacity: 0.25 }} aria-hidden /> High (above {TARGET.high})
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded" style={{ backgroundColor: BANDS.in_range.color, opacity: 0.3 }} aria-hidden /> Target ({TARGET.low}–{TARGET.high})
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded" style={{ backgroundColor: BANDS.low.color, opacity: 0.3 }} aria-hidden /> Low (below {TARGET.low})
        </li>
      </ul>
    </figure>
  )
}

import { BANDS, bandOf, TARGET } from '../../lib/constants'

const MIN = 40
const MAX = 300
const R = 80
const CX = 100
const CY = 100

/** Angle in radians along the half circle (left = MIN, right = MAX). */
const angle = (v) => Math.PI * (1 - (Math.min(Math.max(v, MIN), MAX) - MIN) / (MAX - MIN))
const point = (v, r = R) => [CX + r * Math.cos(angle(v)), CY - r * Math.sin(angle(v))]

function arc(from, to) {
  const [x1, y1] = point(from)
  const [x2, y2] = point(to)
  return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`
}

/**
 * Speedometer for an average: amber (low) · green (target) · red (high) zones and a needle.
 * Decorative for screen readers; the number and band label next to it carry the meaning.
 */
export function Gauge({ value }) {
  const [nx, ny] = point(value, R - 18)
  return (
    <svg viewBox="0 0 200 112" className="w-full max-w-56" aria-hidden>
      <path d={arc(MIN, TARGET.low)} stroke={BANDS.low.color} strokeWidth="16" fill="none" />
      <path d={arc(TARGET.low, TARGET.high)} stroke={BANDS.in_range.color} strokeWidth="16" fill="none" />
      <path d={arc(TARGET.high, MAX)} stroke={BANDS.high.color} strokeWidth="16" fill="none" />
      {/* soften the zones so the needle stands out */}
      <path d={arc(MIN, MAX)} stroke="white" strokeOpacity="0.35" strokeWidth="16" fill="none" />
      <line x1={CX} y1={CY} x2={nx} y2={ny} stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      <circle cx={CX} cy={CY} r="7" fill="#0f172a" />
      <circle cx={CX} cy={CY} r="3" fill="white" />
      <circle cx={nx} cy={ny} r="5" fill={bandOf(value).color} stroke="white" strokeWidth="2" />
    </svg>
  )
}

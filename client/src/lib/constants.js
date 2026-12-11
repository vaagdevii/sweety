import { Coffee, Moon, Sun, Sunrise } from 'lucide-react'

/** The four daily slots, in day order. Keys match the API. Each keeps one icon + hue everywhere. */
export const SLOTS = [
  {
    key: 'morning_fasting',
    label: 'Morning (fasting)',
    short: 'Fasting',
    hint: 'Before breakfast',
    icon: Sunrise,
    tint: 'bg-sky-50 text-sky-600 ring-sky-100',
    dot: '#0ea5e9',
  },
  {
    key: 'after_breakfast',
    label: 'After breakfast',
    short: 'Breakfast',
    hint: '~2 hours after eating',
    icon: Coffee,
    tint: 'bg-fuchsia-50 text-fuchsia-600 ring-fuchsia-100',
    dot: '#d946ef',
  },
  {
    key: 'after_lunch',
    label: 'After lunch',
    short: 'Lunch',
    hint: '~2 hours after eating',
    icon: Sun,
    tint: 'bg-cyan-50 text-cyan-600 ring-cyan-100',
    dot: '#06b6d4',
  },
  {
    key: 'after_dinner',
    label: 'After dinner',
    short: 'Dinner',
    hint: '~2 hours after eating',
    icon: Moon,
    tint: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
    dot: '#6366f1',
  },
]

export const SLOT_BY_KEY = Object.fromEntries(SLOTS.map((s) => [s.key, s]))
export const MAX_READINGS_PER_DAY = SLOTS.length

export const VALUE_MIN = 40
export const VALUE_MAX = 600

/** Display bands (reference only, not medical advice). Mirrors server/src/utils/glucose.js. */
export const BANDS = {
  low: { key: 'low', label: 'Low', hint: 'Below 70 mg/dl', pill: 'bg-low-soft text-low', color: '#d97706' },
  in_range: { key: 'in_range', label: 'In range', hint: '70–180 mg/dl', pill: 'bg-ok-soft text-ok', color: '#10b981' },
  high: { key: 'high', label: 'High', hint: 'Above 180 mg/dl', pill: 'bg-high-soft text-high', color: '#f43f5e' },
}
export const TARGET = { low: 70, high: 180 }

export function bandOf(value) {
  if (value < TARGET.low) return BANDS.low
  if (value > TARGET.high) return BANDS.high
  return BANDS.in_range
}

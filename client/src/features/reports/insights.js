import { bandOf, MAX_READINGS_PER_DAY, SLOT_BY_KEY } from '../../lib/constants'
import { daysInMonth } from '../../lib/dates'

/**
 * Plain-language summaries computed from readings. Pure functions (no React), so the wording
 * rules are easy to test and identical for patients and doctors.
 */

const avg = (values) => Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
const label = (slot) => SLOT_BY_KEY[slot].label.toLowerCase().replace(' (fasting)', '')

/** Headline for one day. Lows outrank highs: they need attention soonest. */
export function dayVerdict(readings) {
  if (!readings.length) return null
  const values = readings.map((r) => r.value)
  const inRange = values.filter((v) => bandOf(v).key === 'in_range').length
  const lows = readings.filter((r) => bandOf(r.value).key === 'low')
  const highs = readings.filter((r) => bandOf(r.value).key === 'high')
  const share = inRange / values.length

  const lines = [`${inRange} of ${values.length} reading${values.length === 1 ? ' was' : 's were'} in the target range.`]
  if (lows.length) {
    const lowest = lows.reduce((a, b) => (b.value < a.value ? b : a))
    lines.push(`Lowest was ${lowest.value} mg/dl ${lowest.slot === 'morning_fasting' ? 'in the morning' : label(lowest.slot)}.`)
  }
  if (highs.length) {
    const highest = highs.reduce((a, b) => (b.value > a.value ? b : a))
    lines.push(`Highest was ${highest.value} mg/dl ${highest.slot === 'morning_fasting' ? 'in the morning' : label(highest.slot)}.`)
  }

  if (lows.length) return { tone: 'low', title: 'Watch for lows', lines }
  if (share === 1) return { tone: 'great', title: values.length === MAX_READINGS_PER_DAY ? 'Great day!' : 'On track so far', lines }
  if (share >= 0.75) return { tone: 'good', title: 'Good day', lines }
  return { tone: 'high', title: highs.length > 1 ? 'A day with highs' : 'One high reading', lines }
}

/** Compare this month's average with last month's, in words. */
export function compareMonths(current, previous) {
  if (!current?.count || !previous?.count) return null
  const diff = Math.round((current.average - previous.average) * 10) / 10
  if (Math.abs(diff) < 1) return { direction: 'same', text: 'About the same as last month' }
  return {
    direction: diff > 0 ? 'up' : 'down',
    text: `${Math.abs(diff)} mg/dl ${diff > 0 ? 'higher' : 'lower'} than last month`,
  }
}

/** Day-by-day summary of a month for the calendar: { date, count, average, band }. */
export function monthDays(month, points) {
  const byDate = new Map()
  for (const p of points) byDate.set(p.date, [...(byDate.get(p.date) ?? []), p.value])
  return Array.from({ length: daysInMonth(month) }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`
    const values = byDate.get(date) ?? []
    const average = values.length ? avg(values) : null
    return { date, day: i + 1, count: values.length, average, band: average === null ? null : bandOf(average) }
  })
}

/**
 * Headline for the month chart: how many logged days averaged in range, and which days had the
 * highest and lowest averages (labelled on the chart).
 */
export function monthJourney(days) {
  const logged = days.filter((d) => d.count)
  if (!logged.length) return null
  const inRange = logged.filter((d) => d.band.key === 'in_range').length
  const highest = logged.reduce((a, b) => (b.average > a.average ? b : a))
  const lowest = logged.reduce((a, b) => (b.average < a.average ? b : a))
  return { logged: logged.length, inRange, highest, lowest, text: `In the green on ${inRange} of ${logged.length} day${logged.length === 1 ? '' : 's'}` }
}

/** Which MedlinePlus topics are relevant, given this month's readings. */
export function learnTopics(points) {
  const bands = points.map((p) => bandOf(p.value).key)
  const topics = []
  const lows = bands.filter((b) => b === 'low').length
  const highs = bands.filter((b) => b === 'high').length
  if (lows) topics.push({ key: 'low', reason: `${lows} low reading${lows > 1 ? 's' : ''} this month` })
  if (highs) topics.push({ key: 'high', reason: `${highs} high reading${highs > 1 ? 's' : ''} this month` })
  if (topics.length < 2) topics.push({ key: 'glucose', reason: 'The basics, from a trusted source' })
  return topics
}

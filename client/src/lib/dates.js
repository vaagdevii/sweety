import { format, parseISO } from 'date-fns'

/**
 * Dates move through the app as 'YYYY-MM-DD' strings (same as the API). These helpers keep all
 * date maths on those strings so the browser's time zone can never shift a day.
 */

/** Today's date in the user's local time zone. */
export const todayIso = () => new Intl.DateTimeFormat('en-CA').format(new Date())

export function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export const monthOf = (iso) => iso.slice(0, 7)

/** 'Thu, 11 Dec 2026' style labels. */
export const formatDate = (iso, pattern = 'EEE, d MMM yyyy') => format(parseISO(iso), pattern)

/** '1 Oct – 15 Oct 2026', or a single date when from === to. */
export function formatRange({ from, to }) {
  if (from === to) return formatDate(from, 'd MMM yyyy')
  const sameYear = from.slice(0, 4) === to.slice(0, 4)
  return `${formatDate(from, sameYear ? 'd MMM' : 'd MMM yyyy')} – ${formatDate(to, 'd MMM yyyy')}`
}

export function greeting(now = new Date()) {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export const daysInMonth = (month) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

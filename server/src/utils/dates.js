/**
 * Calendar-date helpers. Dates travel through the app as 'YYYY-MM-DD' strings so that no
 * time zone conversion can move them; all arithmetic is done in UTC on those strings.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date in 'YYYY-MM-DD' form (rejects 2026-02-30). */
function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Today's date in the given IANA time zone, e.g. todayIn('Asia/Kolkata') → '2026-12-11'. */
function todayIn(timeZone, now = new Date()) {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

const toUtc = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (d) => d.toISOString().slice(0, 10);

function addDays(iso, days) {
  const d = toUtc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}

/**
 * The three report ranges for a selected date:
 *  - daily:        the selected date
 *  - monthToDate:  1st of that month → the selected date
 *  - monthly:      the whole previous month (handles January and month lengths)
 */
function getReportRanges(selected) {
  const d = toUtc(selected);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();

  const monthStart = toIso(new Date(Date.UTC(year, month, 1)));
  const prevMonthStart = toIso(new Date(Date.UTC(year, month - 1, 1)));
  const prevMonthEnd = toIso(new Date(Date.UTC(year, month, 0))); // day 0 = last day of previous month

  return {
    daily: { from: selected, to: selected },
    monthToDate: { from: monthStart, to: selected },
    monthly: { from: prevMonthStart, to: prevMonthEnd },
  };
}

module.exports = { isValidIsoDate, todayIn, addDays, getReportRanges };

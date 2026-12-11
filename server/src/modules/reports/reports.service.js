const { addDays, getReportRanges } = require('../../utils/dates');
const { bandOf } = require('../../utils/glucose');
const { reportCache } = require('../../cache');
const repo = require('./reports.repository');

const toStats = (row, prefix) => {
  const count = row[`${prefix}_count`];
  // No readings → null stats; the UI shows its empty state.
  return count === 0
    ? { count: 0, highest: null, lowest: null, average: null }
    : { count, highest: row[`${prefix}_max`], lowest: row[`${prefix}_min`], average: row[`${prefix}_avg`] };
};

async function buildReport(userId, date) {
  const ranges = getReportRanges(date);
  const [row, readings] = await Promise.all([repo.summary(userId, ranges), repo.readingsOn(userId, date)]);
  return {
    date,
    daily: { range: ranges.daily, stats: toStats(row, 'daily'), readings },
    monthToDate: { range: ranges.monthToDate, stats: toStats(row, 'mtd') },
    monthly: { range: ranges.monthly, stats: toStats(row, 'monthly') },
  };
}

/** Readings for a calendar month (for the chart) plus how many were low / in range / high. */
async function buildTrend(userId, month) {
  const [y, m] = month.split('-').map(Number);
  const from = `${month}-01`;
  const to = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  const points = await repo.readingsBetween(userId, from, to);

  const bands = { low: 0, in_range: 0, high: 0 };
  for (const p of points) bands[bandOf(p.value)] += 1;
  return { month, range: { from, to }, points, bands };
}

// Estimated A1c from the average glucose (ADAG study: eAG = 28.7 × A1c − 46.7).
// Shown only with enough data, and always labelled as an estimate, not a lab result.
const A1C_MIN_DAYS = 14;
const A1C_MIN_READINGS = 28;
const estimateA1c = (avg) => Math.round(((avg + 46.7) / 28.7) * 10) / 10;

/** Consecutive days with all four readings, ending on `date` (or the day before, if `date` isn't complete yet). */
function streakFrom(completeDays, date) {
  const set = new Set(completeDays);
  let day = set.has(date) ? date : addDays(date, -1);
  let streak = 0;
  while (set.has(day)) {
    streak += 1;
    day = addDays(day, -1);
  }
  return streak;
}

async function buildInsights(userId, date) {
  const [stats, complete] = await Promise.all([repo.last90Days(userId, date), repo.completeDays(userId, date)]);
  const enough = stats.days >= A1C_MIN_DAYS && stats.readings >= A1C_MIN_READINGS;
  return {
    date,
    estimatedA1c: {
      value: enough ? estimateA1c(stats.average) : null,
      average90: stats.average,
      readings: stats.readings,
      days: stats.days,
      minDays: A1C_MIN_DAYS,
    },
    streak: { completeDays: streakFrom(complete, date) },
    logging: { daysLogged: stats.daysLogged30, ofDays: 30 },
  };
}

const getReport = (userId, date) => reportCache.remember(userId, 'summary', date, () => buildReport(userId, date));
const getTrend = (userId, month) => reportCache.remember(userId, 'trend', month, () => buildTrend(userId, month));
const getInsights = (userId, date) => reportCache.remember(userId, 'insights', date, () => buildInsights(userId, date));

module.exports = { getReport, getTrend, getInsights, buildReport, buildTrend, buildInsights, estimateA1c, streakFrom };

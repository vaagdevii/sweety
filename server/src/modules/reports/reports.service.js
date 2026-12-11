const { getReportRanges } = require('../../utils/dates');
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

const getReport = (userId, date) => reportCache.remember(userId, 'summary', date, () => buildReport(userId, date));
const getTrend = (userId, month) => reportCache.remember(userId, 'trend', month, () => buildTrend(userId, month));

module.exports = { getReport, getTrend, buildReport, buildTrend };

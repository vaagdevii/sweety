const { isValidIsoDate, todayIn, getReportRanges } = require('../../src/utils/dates');

describe('getReportRanges', () => {
  test('matches the example in the brief (15 Oct 2026)', () => {
    expect(getReportRanges('2026-10-15')).toEqual({
      daily: { from: '2026-10-15', to: '2026-10-15' },
      monthToDate: { from: '2026-10-01', to: '2026-10-15' },
      monthly: { from: '2026-09-01', to: '2026-09-30' },
    });
  });

  test('January looks back to December of the previous year', () => {
    expect(getReportRanges('2026-01-10').monthly).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });

  test('previous month length is exact, including leap years', () => {
    expect(getReportRanges('2024-03-31').monthly).toEqual({ from: '2024-02-01', to: '2024-02-29' });
    expect(getReportRanges('2026-03-01').monthly).toEqual({ from: '2026-02-01', to: '2026-02-28' });
  });

  test('on the 1st, month-to-date is a single day', () => {
    expect(getReportRanges('2026-11-01').monthToDate).toEqual({ from: '2026-11-01', to: '2026-11-01' });
  });
});

describe('isValidIsoDate', () => {
  test.each(['2026-12-11', '2024-02-29'])('accepts %s', (d) => expect(isValidIsoDate(d)).toBe(true));
  test.each(['2026-02-30', '2025-02-29', '11-12-2026', '2026-1-5', '', null])('rejects %s', (d) =>
    expect(isValidIsoDate(d)).toBe(false),
  );
});

describe('todayIn', () => {
  test('uses the given time zone, not UTC', () => {
    const lateUtc = new Date('2026-12-10T20:00:00Z'); // already 11 Dec in India
    expect(todayIn('Asia/Kolkata', lateUtc)).toBe('2026-12-11');
    expect(todayIn('UTC', lateUtc)).toBe('2026-12-10');
  });
});

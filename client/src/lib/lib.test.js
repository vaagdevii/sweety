import { bandOf } from './constants'
import { addDays, formatRange } from './dates'

describe('bandOf', () => {
  test.each([
    [69, 'low'],
    [70, 'in_range'],
    [180, 'in_range'],
    [181, 'high'],
  ])('%i mg/dl → %s', (value, key) => expect(bandOf(value).key).toBe(key))
})

describe('dates', () => {
  test('formatRange matches the brief’s examples', () => {
    expect(formatRange({ from: '2026-10-15', to: '2026-10-15' })).toBe('15 Oct 2026')
    expect(formatRange({ from: '2026-10-01', to: '2026-10-15' })).toBe('1 Oct – 15 Oct 2026')
    expect(formatRange({ from: '2025-12-01', to: '2026-01-05' })).toBe('1 Dec 2025 – 5 Jan 2026')
  })

  test('addDays crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

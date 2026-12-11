import { compareMonths, dayVerdict, learnTopics, monthDays, slotPattern } from './insights'

const r = (slot, value, date = '2026-12-10') => ({ slot, value, date })

describe('dayVerdict', () => {
  test('all four in range is a great day', () => {
    const v = dayVerdict([r('morning_fasting', 95), r('after_breakfast', 140), r('after_lunch', 150), r('after_dinner', 130)])
    expect(v).toMatchObject({ tone: 'great', title: 'Great day!' })
    expect(v.lines[0]).toBe('4 of 4 readings were in the target range.')
  })

  test('any low takes priority and names it', () => {
    const v = dayVerdict([r('morning_fasting', 62), r('after_lunch', 250)])
    expect(v.tone).toBe('low')
    expect(v.lines).toContain('Lowest was 62 mg/dl in the morning.')
    expect(v.lines).toContain('Highest was 250 mg/dl after lunch.')
  })

  test('highs without lows', () => {
    expect(dayVerdict([r('after_lunch', 190), r('after_dinner', 260)]).title).toBe('A day with highs')
  })

  test('no readings → null (empty state)', () => expect(dayVerdict([])).toBeNull())
})

test('compareMonths phrases the difference', () => {
  expect(compareMonths({ count: 5, average: 150 }, { count: 9, average: 162.4 })).toEqual({ direction: 'down', text: '12.4 mg/dl lower than last month' })
  expect(compareMonths({ count: 5, average: 150 }, { count: 0 })).toBeNull()
})

test('monthDays fills every day of the month', () => {
  const days = monthDays('2026-02', [r('after_lunch', 100, '2026-02-03'), r('after_dinner', 200, '2026-02-03')])
  expect(days).toHaveLength(28)
  expect(days[2]).toMatchObject({ date: '2026-02-03', count: 2, average: 150 })
  expect(days[3].band).toBeNull()
})

test('slotPattern finds the toughest time of day', () => {
  const { toughest } = slotPattern([r('after_dinner', 230), r('after_dinner', 210), r('after_lunch', 150)])
  expect(toughest).toMatchObject({ slot: 'after_dinner', average: 220 })
  expect(slotPattern([r('after_lunch', 150)]).toughest).toBeNull()
})

test('learnTopics follows the readings', () => {
  expect(learnTopics([r('after_lunch', 60), r('after_lunch', 250)]).map((t) => t.key)).toEqual(['low', 'high'])
  expect(learnTopics([r('after_lunch', 120)]).map((t) => t.key)).toEqual(['glucose'])
})

const { createSchema, MESSAGES } = require('../../src/modules/readings/readings.schema');

const base = { date: '2026-01-15', slot: 'after_lunch', value: 120 };
const firstError = (body) => createSchema.safeParse(body).error?.issues[0].message;

describe('reading validation', () => {
  test('accepts a valid reading and coerces numeric strings', () => {
    expect(createSchema.parse({ ...base, value: '95' })).toEqual({ ...base, value: 95 });
  });

  test.each([undefined, null, '', '   '])('value %p → required message', (value) => {
    expect(firstError({ ...base, value })).toBe(MESSAGES.valueRequired);
  });

  test.each([39, 601, 120.5, 'abc', -5])('value %p → range message', (value) => {
    expect(firstError({ ...base, value })).toBe(MESSAGES.valueRange);
  });

  test.each([40, 600])('boundary value %p is allowed', (value) => {
    expect(createSchema.safeParse({ ...base, value }).success).toBe(true);
  });

  test('future date → future message', () => {
    expect(firstError({ ...base, date: '2999-01-01' })).toBe(MESSAGES.futureDate);
  });

  test('unknown slot is rejected', () => {
    expect(firstError({ ...base, slot: 'midnight_snack' })).toBe('Please choose a time slot.');
  });
});

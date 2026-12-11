const { z } = require('zod');
const env = require('../../config/env');
const { SLOT_KEYS } = require('../../utils/slots');
const { isValidIsoDate, todayIn } = require('../../utils/dates');

// Messages exactly as specified in the assignment.
const MESSAGES = Object.freeze({
  valueRequired: 'Please enter a glucose value.',
  valueRange: 'Value must be between 40 and 600 mg/dl.',
  futureDate: 'Date cannot be in the future.',
  maxPerDay: 'You can add only 4 readings per day.',
});

const MIN_VALUE = 40;
const MAX_VALUE = 600;

/** Accepts 120 or "120"; rejects empty, non-numeric, decimals and out-of-range values. */
const valueField = z.any().transform((raw, ctx) => {
  if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
    ctx.addIssue({ code: 'custom', message: MESSAGES.valueRequired });
    return z.NEVER;
  }
  const n = typeof raw === 'string' ? Number(raw.trim()) : raw;
  if (typeof n !== 'number' || !Number.isInteger(n) || n < MIN_VALUE || n > MAX_VALUE) {
    ctx.addIssue({ code: 'custom', message: MESSAGES.valueRange });
    return z.NEVER;
  }
  return n;
});

const dateField = z
  .string({ error: 'Please choose a date.' })
  .refine(isValidIsoDate, { message: 'Please choose a valid date.', abort: true })
  // Evaluated on every request, so "today" is always current in the app's time zone.
  .refine((d) => d <= todayIn(env.APP_TIMEZONE), MESSAGES.futureDate);

const slotField = z.enum(SLOT_KEYS, { error: 'Please choose a time slot.' });

// `value` is listed first so its message leads when several fields are invalid.
const createSchema = z.preprocess(
  (body) => (body && typeof body === 'object' ? { value: null, ...body } : body),
  z.object({ value: valueField, date: dateField, slot: slotField }),
);

const updateSchema = z
  .object({ value: valueField.optional(), date: dateField.optional(), slot: slotField.optional() })
  .refine((b) => b.value !== undefined || b.date !== undefined || b.slot !== undefined, 'Nothing to update.');

const optionalDate = z.string().refine(isValidIsoDate, 'Please use a valid YYYY-MM-DD date.').optional();

const listQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    date: optionalDate,
    from: optionalDate,
    to: optionalDate,
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { message: '"from" must be on or before "to".', path: ['from'] });

const idParamSchema = z.object({ id: z.coerce.number().int().positive('Invalid reading id.') });

module.exports = { MESSAGES, createSchema, updateSchema, listQuerySchema, idParamSchema };

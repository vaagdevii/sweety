const { z } = require('zod');
const env = require('../../config/env');
const { isValidIsoDate, todayIn } = require('../../utils/dates');

const reportQuerySchema = z.object({
  // Defaults to today in the app's time zone.
  date: z
    .string()
    .optional()
    .transform((d) => d ?? todayIn(env.APP_TIMEZONE))
    .refine(isValidIsoDate, { message: 'Please choose a valid date.', abort: true })
    .refine((d) => d <= todayIn(env.APP_TIMEZONE), 'Date cannot be in the future.'),
});

const trendQuerySchema = z.object({
  month: z
    .string()
    .optional()
    .transform((m) => m ?? todayIn(env.APP_TIMEZONE).slice(0, 7))
    .refine((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m), 'Please use a YYYY-MM month.'),
});

module.exports = { reportQuerySchema, trendQuerySchema };

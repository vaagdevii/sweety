import { z } from 'zod'
import { SLOTS, VALUE_MAX, VALUE_MIN } from './constants'
import { todayIso } from './dates'

// Same wording as the API (server/src/modules/readings/readings.schema.js).
export const MESSAGES = {
  valueRequired: 'Please enter a glucose value.',
  valueRange: `Value must be between ${VALUE_MIN} and ${VALUE_MAX} mg/dl.`,
  futureDate: 'Date cannot be in the future.',
}

export const readingSchema = z.object({
  date: z
    .string()
    .min(1, 'Please choose a date.')
    .refine((d) => d <= todayIso(), MESSAGES.futureDate),
  slot: z.enum(
    SLOTS.map((s) => s.key),
    { error: 'Please choose a time slot.' },
  ),
  value: z
    .string()
    .trim()
    .min(1, MESSAGES.valueRequired)
    .refine((v) => /^\d+$/.test(v) && Number(v) >= VALUE_MIN && Number(v) <= VALUE_MAX, MESSAGES.valueRange)
    .transform(Number),
})

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Please enter your email.').pipe(z.email('Please enter a valid email address.')),
  password: z.string().min(1, 'Please enter your password.'),
})

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().min(1, 'Please enter your email.').pipe(z.email('Please enter a valid email address.')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .regex(/[A-Za-z]/, 'Password must contain a letter.')
    .regex(/\d/, 'Password must contain a number.'),
})

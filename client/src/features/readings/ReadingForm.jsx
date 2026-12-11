import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Trash2 } from 'lucide-react'
import { SLOTS, VALUE_MAX, VALUE_MIN } from '../../lib/constants'
import { readingSchema } from '../../lib/validation'
import { todayIso } from '../../lib/dates'
import { cn } from '../../lib/cn'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { inputClass } from '../../components/ui/inputClass'
import { BandPill } from '../../components/ui/Glucose'
import { applyServerErrors } from '../auth/serverErrors'

/**
 * Pure form (no data fetching) so it is easy to test.
 *  - takenSlots: slots already logged on the chosen date (disabled, with a reason)
 *  - onDateChange: lets the parent load taken slots for another date
 *  - onSubmit(values) → resolves, or rejects with an ApiError whose fields map onto inputs
 */
export function ReadingForm({ initial, takenSlots = [], onDateChange, onSubmit, onCancel, onDelete, submitLabel = 'Save reading' }) {
  const [formError, setFormError] = useState(null)
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(readingSchema),
    defaultValues: { date: initial?.date ?? todayIso(), slot: initial?.slot ?? '', value: initial?.value?.toString() ?? '' },
  })
  const [date, slot, value] = useWatch({ control, name: ['date', 'slot', 'value'] })

  useEffect(() => {
    onDateChange?.(date)
  }, [date, onDateChange])

  const numeric = /^\d+$/.test(value ?? '') ? Number(value) : null
  const showPreview = numeric !== null && numeric >= VALUE_MIN && numeric <= VALUE_MAX

  const submit = async (values) => {
    setFormError(null)
    try {
      await onSubmit(values)
    } catch (err) {
      setFormError(applyServerErrors(err, setError, ['date', 'slot', 'value']))
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5">
      {formError && (
        <p role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="size-4 shrink-0" /> {formError}
        </p>
      )}

      <Field label="Glucose value" error={errors.value?.message}>
        {(a11y) => (
          <div className="relative">
            <input
              {...a11y}
              {...register('value')}
              data-autofocus
              inputMode="numeric"
              placeholder="e.g. 112"
              className={cn(inputClass(errors.value), 'h-16 pr-24 font-display text-3xl! font-bold tabular')}
            />
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-2">
              {showPreview && <BandPill value={numeric} />}
              <span className="text-sm font-medium text-slate-400">mg/dl</span>
            </div>
          </div>
        )}
      </Field>

      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium text-slate-700">Time slot</legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-describedby={errors.slot ? 'slot-error' : undefined}>
          {SLOTS.map(({ key, label, icon: Icon }) => {
            const taken = takenSlots.includes(key) && key !== initial?.slot
            const selected = slot === key
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={taken}
                title={taken ? 'Already logged for this date' : undefined}
                onClick={() => setValue('slot', key, { shouldValidate: true })}
                className={cn(
                  'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition',
                  selected
                    ? 'border-brand-400 bg-brand-50 text-brand-800 ring-4 ring-brand-100'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50',
                  taken && 'cursor-not-allowed border-dashed bg-slate-50 text-slate-400 hover:bg-slate-50',
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="leading-tight">
                  {label}
                  {taken && <span className="block text-[11px] font-normal">Already logged</span>}
                </span>
              </button>
            )
          })}
        </div>
        {errors.slot && (
          <p id="slot-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-rose-600">
            <AlertCircle className="size-4" aria-hidden /> {errors.slot.message}
          </p>
        )}
      </fieldset>

      <Field label="Date" error={errors.date?.message}>
        {(a11y) => <input {...a11y} type="date" max={todayIso()} className={inputClass(errors.date)} {...register('date')} />}
      </Field>

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        {onDelete && (
          <Button type="button" variant="ghost" onClick={onDelete} className="text-rose-600! hover:bg-rose-50 sm:mr-auto">
            <Trash2 className="size-4" aria-hidden /> Delete reading
          </Button>
        )}
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

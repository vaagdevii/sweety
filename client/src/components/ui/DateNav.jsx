import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addDays, formatDate, todayIso } from '../../lib/dates'
import { IconButton } from './Button'

/** ‹ Thu, 11 Dec › with a native date picker underneath; future dates are not selectable. */
export function DateNav({ value, onChange }) {
  const today = todayIso()
  const isToday = value === today
  return (
    <div className="flex items-center gap-2">
      <div className="card flex items-center gap-1 p-1">
        <IconButton label="Previous day" onClick={() => onChange(addDays(value, -1))}>
          <ChevronLeft className="size-5" />
        </IconButton>
        <label className="relative cursor-pointer rounded-lg px-2 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 sm:py-1.5">
          <span className="whitespace-nowrap tabular">{formatDate(value, 'EEE, d MMM')}</span>
          <input
            type="date"
            aria-label="Choose date"
            value={value}
            max={today}
            onChange={(e) => e.target.value && onChange(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
        <IconButton
          label="Next day"
          onClick={() => onChange(addDays(value, 1))}
          disabled={isToday}
          className="disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRight className="size-5" />
        </IconButton>
      </div>
      {!isToday && (
        <button
          type="button"
          onClick={() => onChange(today)}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
        >
          Today
        </button>
      )}
    </div>
  )
}

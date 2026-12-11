import { motion } from 'framer-motion'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { SLOT_BY_KEY } from '../../lib/constants'
import { IconButton } from '../../components/ui/Button'
import { BandPill, RangeBar, SlotIcon } from '../../components/ui/Glucose'

/** One of the four daily slots: the logged reading, or an inviting empty card to add it. */
export function SlotCard({ slot, reading, onAdd, onEdit, onDelete, index = 0 }) {
  const meta = SLOT_BY_KEY[slot]
  const enter = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: index * 0.05 } }

  if (!reading) {
    return (
      <motion.button
        {...enter}
        type="button"
        onClick={onAdd}
        className="group flex min-h-44 flex-col justify-between rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-5 text-left transition hover:border-brand-300 hover:bg-brand-50/40"
      >
        <div className="flex items-center gap-3">
          <SlotIcon slot={slot} />
          <div>
            <p className="font-semibold text-slate-900">{meta.label}</p>
            <p className="text-xs text-slate-500">{meta.hint}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-brand-600/30 transition group-hover:bg-brand-700">
          <Plus className="size-4" aria-hidden /> Log reading
        </span>
      </motion.button>
    )
  }

  return (
    <motion.article {...enter} className="card flex min-h-44 flex-col justify-between p-5" aria-label={`${meta.label}: ${reading.value} mg/dl`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <SlotIcon slot={slot} />
          <div>
            <p className="font-semibold text-slate-900">{meta.label}</p>
            <p className="text-xs text-slate-500">{meta.hint}</p>
          </div>
        </div>
        <div className="-mr-2 -mt-1 flex">
          <IconButton label={`Edit ${meta.label} reading`} onClick={onEdit}>
            <Pencil className="size-4" />
          </IconButton>
          <IconButton label={`Delete ${meta.label} reading`} onClick={onDelete} className="hover:bg-rose-50 hover:text-rose-600">
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div className="flex items-end justify-between gap-3">
          <p className="font-display text-4xl font-extrabold leading-none text-slate-900 tabular">
            {reading.value}
            <span className="ml-1.5 text-sm font-medium text-slate-400">mg/dl</span>
          </p>
          <BandPill value={reading.value} />
        </div>
        <RangeBar value={reading.value} />
      </div>
    </motion.article>
  )
}

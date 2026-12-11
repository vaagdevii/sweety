import { useState } from 'react'
import { ChevronLeft, ChevronRight, ClipboardList, Pencil, Trash2 } from 'lucide-react'
import { SLOT_BY_KEY } from '../../lib/constants'
import { daysInMonth, formatDate, monthOf, todayIso } from '../../lib/dates'
import { Button, IconButton } from '../../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { BandPill, SlotIcon } from '../../components/ui/Glucose'
import { PageHeader } from '../../components/ui/PageHeader'
import { inputClass } from '../../components/ui/inputClass'
import { ReadingModal } from './ReadingModal'
import { useDeleteReading, useHistory } from './queries'

const PAGE_SIZE = 20

export default function HistoryPage() {
  const [month, setMonth] = useState(() => monthOf(todayIso()))
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null)
  const remove = useDeleteReading()

  const params = { page, limit: PAGE_SIZE, from: `${month}-01`, to: `${month}-${String(daysInMonth(month)).padStart(2, '0')}` }
  const history = useHistory(params)
  const { data: rows = [], meta } = history.data ?? {}
  const first = meta?.total ? (meta.page - 1) * meta.limit + 1 : 0
  const last = meta ? Math.min(meta.page * meta.limit, meta.total) : 0

  const changeMonth = (value) => {
    if (!value) return
    setMonth(value)
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="History"
        subtitle="Every reading you have logged, newest first."
        actions={
          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            Month
            <input type="month" value={month} max={monthOf(todayIso())} onChange={(e) => changeMonth(e.target.value)} className={`${inputClass()} w-44`} />
          </label>
        }
      />

      {history.isError ? (
        <ErrorState error={history.error} onRetry={history.refetch} />
      ) : history.isPending ? (
        <div className="card space-y-3 p-4">
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12" />)}
        </div>
      ) : !rows.length ? (
        <div className="card">
          <EmptyState icon={ClipboardList} title={`No readings in ${formatDate(`${month}-01`, 'MMMM yyyy')}`}>
            Pick another month, or log a reading from the Today page.
          </EmptyState>
        </div>
      ) : (
        <div className={`card overflow-hidden transition-opacity ${history.isPlaceholderData ? 'opacity-60' : ''}`}>
          <table className="w-full text-sm">
            <caption className="sr-only">Readings for {month}</caption>
            <thead className="hidden bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 sm:table-header-group">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Time slot</th>
                <th className="px-5 py-3 text-right">Value</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 px-4 py-3 hover:bg-slate-50/60 sm:table-row sm:p-0">
                  <td className="col-span-3 text-xs text-slate-500 sm:px-5 sm:py-3 sm:text-sm sm:text-slate-700">
                    {formatDate(r.date, 'EEE, d MMM')}
                  </td>
                  <td className="sm:px-5 sm:py-3">
                    <span className="flex items-center gap-3">
                      <SlotIcon slot={r.slot} size="sm" />
                      <span className="font-medium text-slate-800">{SLOT_BY_KEY[r.slot].label}</span>
                    </span>
                  </td>
                  <td className="text-right font-display text-base font-bold text-slate-900 tabular sm:px-5 sm:py-3">
                    {r.value} <span className="text-xs font-medium text-slate-400">mg/dl</span>
                  </td>
                  <td className="hidden sm:table-cell sm:px-5 sm:py-3">
                    <BandPill value={r.value} />
                  </td>
                  <td className="flex justify-end sm:table-cell sm:px-5 sm:py-3">
                    <span className="flex justify-end">
                      <IconButton label="Edit reading" onClick={() => setEditing(r)}>
                        <Pencil className="size-4" />
                      </IconButton>
                      <IconButton label="Delete reading" onClick={() => remove.mutate(r)} className="hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="size-4" />
                      </IconButton>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <nav aria-label="Pagination" className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
            <p className="text-slate-500">
              Showing <span className="font-semibold text-slate-800 tabular">{first}–{last}</span> of{' '}
              <span className="font-semibold text-slate-800 tabular">{meta.total}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="size-4" /> Prev
              </Button>
              <span className="text-slate-500 tabular">
                {meta.page} / {meta.pages}
              </span>
              <Button variant="secondary" size="sm" disabled={page >= meta.pages} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight className="size-4" />
              </Button>
            </div>
          </nav>
        </div>
      )}

      <ReadingModal reading={editing} onClose={() => setEditing(null)} />
    </>
  )
}

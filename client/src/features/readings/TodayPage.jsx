import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAuth } from '../auth/authContext'
import { SLOTS, MAX_READINGS_PER_DAY } from '../../lib/constants'
import { formatDate, greeting, todayIso } from '../../lib/dates'
import { Button } from '../../components/ui/Button'
import { DateNav } from '../../components/ui/DateNav'
import { ErrorState, Skeleton } from '../../components/ui/Feedback'
import { PageHeader } from '../../components/ui/PageHeader'
import { DaySummary } from './DaySummary'
import { ReadingModal } from './ReadingModal'
import { SlotCard } from './SlotCard'
import { useDayReadings, useDeleteReading } from './queries'

export default function TodayPage() {
  const { user } = useAuth()
  const [date, setDate] = useState(todayIso)
  const [editing, setEditing] = useState(null) // a reading, a { date, slot } draft, or null
  const day = useDayReadings(date)
  const remove = useDeleteReading()

  const readings = day.data ?? []
  const bySlot = Object.fromEntries(readings.map((r) => [r.slot, r]))
  const firstOpenSlot = SLOTS.find((s) => !bySlot[s.key])?.key
  const isToday = date === todayIso()

  return (
    <>
      <PageHeader
        title={isToday ? `${greeting()}, ${user.name.split(' ')[0]}` : formatDate(date, 'EEEE, d MMMM')}
        subtitle={isToday ? formatDate(date, 'EEEE, d MMMM yyyy') : 'Viewing a past day'}
        actions={
          <>
            <DateNav value={date} onChange={setDate} />
            <Button
              onClick={() => setEditing({ date, slot: firstOpenSlot })}
              disabled={readings.length >= MAX_READINGS_PER_DAY}
              title={readings.length >= MAX_READINGS_PER_DAY ? 'All four readings are logged for this day' : undefined}
            >
              <Plus className="size-4" aria-hidden /> Add reading
            </Button>
          </>
        }
      />

      {day.isError ? (
        <ErrorState error={day.error} onRetry={day.refetch} />
      ) : day.isPending ? (
        <div className="space-y-6" aria-busy="true">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[88px]" />)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-44" />)}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <DaySummary readings={readings} />
          <section aria-label="Readings by time slot" className="grid gap-4 sm:grid-cols-2">
            {SLOTS.map(({ key }, i) => (
              <SlotCard
                key={`${date}-${key}`}
                index={i}
                slot={key}
                reading={bySlot[key]}
                onAdd={() => setEditing({ date, slot: key })}
                onEdit={() => setEditing(bySlot[key])}
                onDelete={() => remove.mutate(bySlot[key])}
              />
            ))}
          </section>
        </div>
      )}

      <ReadingModal reading={editing} onClose={() => setEditing(null)} />
    </>
  )
}

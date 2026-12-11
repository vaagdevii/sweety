import { useCallback, useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { ReadingForm } from './ReadingForm'
import { useDayReadings, useDeleteReading, useSaveReading } from './queries'

/**
 * Add / edit dialog. `reading` is either an existing reading (edit) or a draft such as
 * { date, slot } (add, with the slot pre-selected). Pass null to close.
 */
export function ReadingModal({ reading, onClose }) {
  const editing = Boolean(reading?.id)
  const [date, setDate] = useState(reading?.date)
  const day = useDayReadings(date ?? reading?.date, { enabled: Boolean(reading) })
  const save = useSaveReading()
  const remove = useDeleteReading()
  const onDateChange = useCallback((d) => setDate(d), [])

  const takenSlots = (day.data ?? []).map((r) => r.slot)

  return (
    <Modal
      open={Boolean(reading)}
      onClose={onClose}
      title={editing ? 'Edit reading' : 'Log a reading'}
      description={editing ? 'Update the value, slot or date.' : 'Enter the value from your meter.'}
    >
      {reading && (
        <ReadingForm
          key={reading.id ?? `${reading.date}-${reading.slot}`}
          initial={reading}
          takenSlots={takenSlots}
          onDateChange={onDateChange}
          onCancel={onClose}
          submitLabel={editing ? 'Save changes' : 'Save reading'}
          onDelete={editing ? () => remove.mutate(reading, { onSuccess: onClose }) : undefined}
          onSubmit={async (values) => {
            await save.mutateAsync({ id: reading.id, values })
            onClose()
          }}
        />
      )}
    </Modal>
  )
}

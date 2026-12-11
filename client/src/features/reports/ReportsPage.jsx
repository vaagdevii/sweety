import { useState } from 'react'
import { reportsApi } from '../../api/endpoints'
import { todayIso } from '../../lib/dates'
import { DateNav } from '../../components/ui/DateNav'
import { PageHeader } from '../../components/ui/PageHeader'
import { ReportsView } from './ReportsView'

const KEY_PREFIX = ['reports'] // invalidated by every reading change (see readings/queries.js)

export default function ReportsPage() {
  const [date, setDate] = useState(todayIso)
  return (
    <>
      <PageHeader title="Reports" subtitle="How your sugar levels are doing, in plain words." actions={<DateNav value={date} onChange={setDate} />} />
      <ReportsView date={date} onDateChange={setDate} keyPrefix={KEY_PREFIX} fetchers={reportsApi} />
    </>
  )
}

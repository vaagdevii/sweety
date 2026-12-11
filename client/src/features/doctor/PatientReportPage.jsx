import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Eye } from 'lucide-react'
import { doctorApi } from '../../api/endpoints'
import { todayIso } from '../../lib/dates'
import { DateNav } from '../../components/ui/DateNav'
import { PageHeader } from '../../components/ui/PageHeader'
import { ReportsView } from '../reports/ReportsView'

export default function PatientReportPage() {
  const patientId = Number(useParams().patientId)
  const [date, setDate] = useState(todayIso)
  const fetchers = useMemo(
    () => ({
      summary: (d) => doctorApi.summary(patientId, d),
      trend: (m) => doctorApi.trend(patientId, m),
      insights: (d) => doctorApi.insights(patientId, d),
    }),
    [patientId],
  )
  // Title from the (usually cached) patient list.
  const patients = useQuery({ queryKey: ['doctor', 'patients'], queryFn: doctorApi.patients })
  const name = patients.data?.find((p) => p.id === patientId)?.name ?? 'Patient'

  return (
    <>
      <Link to="/patients" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-700">
        <ArrowLeft className="size-4" /> All patients
      </Link>
      <PageHeader title={name} subtitle="Reports" actions={<DateNav value={date} onChange={setDate} />} />
      <p className="-mt-2 mb-6 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">
        <Eye className="size-3.5" aria-hidden /> Read-only view
      </p>
      <ReportsView date={date} onDateChange={setDate} keyPrefix={['doctor', patientId]} fetchers={fetchers} />
    </>
  )
}

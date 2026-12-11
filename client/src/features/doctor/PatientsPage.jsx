import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ChevronRight, UserRound } from 'lucide-react'
import { doctorApi } from '../../api/endpoints'
import { SLOT_BY_KEY } from '../../lib/constants'
import { formatDate } from '../../lib/dates'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { BandPill } from '../../components/ui/Glucose'
import { PageHeader } from '../../components/ui/PageHeader'

const initials = (name) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

export default function PatientsPage() {
  const patients = useQuery({ queryKey: ['doctor', 'patients'], queryFn: doctorApi.patients })

  return (
    <>
      <PageHeader title="Your patients" subtitle="Patients who have shared their reports with you. Open one to see them (read-only)." />
      {patients.isError ? (
        <ErrorState error={patients.error} onRetry={patients.refetch} />
      ) : patients.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-44" />)}
        </div>
      ) : !patients.data.length ? (
        <div className="card">
          <EmptyState icon={UserRound} title="No patients yet">
            Patients appear here when they share their reports with you from their Care team page, using your email.
          </EmptyState>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {patients.data.map((p, i) => (
            <motion.li key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link
                to={`/patients/${p.id}`}
                className="card group flex h-full flex-col gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-(--shadow-lift)"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-sm font-bold text-white">
                    {initials(p.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{p.name}</p>
                    <p className="truncate text-xs text-slate-500">{p.email}</p>
                  </div>
                  <ChevronRight className="ml-auto size-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" aria-hidden />
                </div>
                {p.lastReadingValue ? (
                  <div className="flex items-end justify-between rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
                    <div>
                      <p className="text-xs text-slate-500">
                        Last reading · {formatDate(p.lastReadingDate, 'd MMM')} · {SLOT_BY_KEY[p.lastReadingSlot].short}
                      </p>
                      <p className="font-display text-2xl font-bold text-slate-900 tabular">
                        {p.lastReadingValue} <span className="text-xs font-medium text-slate-400">mg/dl</span>
                      </p>
                    </div>
                    <BandPill value={p.lastReadingValue} />
                  </div>
                ) : (
                  <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">No readings logged yet.</p>
                )}
                <p className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-800 tabular">{p.readingsLast7Days}</span> of 28 readings logged in the last 7 days
                </p>
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </>
  )
}

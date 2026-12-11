import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Lock, Send, Stethoscope, UserMinus } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { sharingApi } from '../../api/endpoints'
import { formatDate } from '../../lib/dates'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Field'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'

const KEY = ['sharing']
const schema = z.object({
  email: z.string().trim().min(1, 'Please enter your doctor’s email.').pipe(z.email('Please enter a valid email address.')),
})

const initials = (name) =>
  name
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')

function ShareForm() {
  const qc = useQueryClient()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email }) => {
    try {
      const doctor = await sharingApi.share(email)
      toast.success(`${doctor.name} can now see your reports`)
      reset()
      await qc.invalidateQueries({ queryKey: KEY })
    } catch (err) {
      // Every failure here (unknown doctor, already shared, offline) is about the email, so show it there.
      setError('email', { type: 'server', message: err.fields?.email ?? err.message })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <Field label="Doctor’s email" error={errors.email?.message} className="flex-1">
        {(a11y) => <Input {...a11y} type="email" autoComplete="off" placeholder="doctor@clinic.com" error={errors.email} {...register('email')} />}
      </Field>
      <Button type="submit" loading={isSubmitting} className="sm:mt-7">
        <Send className="size-4" aria-hidden /> Share my reports
      </Button>
    </form>
  )
}

/** Patients choose which doctors can see their reports, and can take access back at any time. */
export default function CareTeamPage() {
  const qc = useQueryClient()
  const doctors = useQuery({ queryKey: KEY, queryFn: sharingApi.list })
  const [removing, setRemoving] = useState(null)

  const revoke = useMutation({
    mutationFn: (doctor) => sharingApi.remove(doctor.id),
    onSuccess: (_res, doctor) => {
      toast(`${doctor.name} can no longer see your reports`)
      setRemoving(null)
      return qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (err) => toast.error(err.message),
  })

  return (
    <>
      <PageHeader title="Care team" subtitle="Share your reports with your doctor. You stay in control." />

      {/* min-w-0 lets the columns shrink below their longest line (emails), so phones never scroll sideways */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0">
        <div className="space-y-6">
          <section className="card p-6" aria-labelledby="share-heading">
            <h2 id="share-heading" className="text-lg font-bold">
              Add your doctor
            </h2>
            <p className="mb-5 mt-1 text-sm text-slate-500">Enter the email your doctor uses for their Sweety account.</p>
            {/* Re-mount when the list changes, so stale messages never outlive the action they described */}
            <ShareForm key={doctors.data?.map((d) => d.id).join(',') ?? ''} />
          </section>

          <section className="card p-6" aria-labelledby="access-heading">
            <h2 id="access-heading" className="mb-4 text-lg font-bold">
              Who can see your reports
            </h2>
            {doctors.isError ? (
              <ErrorState error={doctors.error} onRetry={doctors.refetch} />
            ) : doctors.isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            ) : !doctors.data.length ? (
              <EmptyState compact icon={Lock} title="Only you can see your readings">
                Add your doctor above when you want them to follow your progress.
              </EmptyState>
            ) : (
              <ul className="divide-y divide-slate-100">
                <AnimatePresence initial={false}>
                  {doctors.data.map((d) => (
                    <motion.li
                      key={d.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      className="flex items-center gap-3 py-3"
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-sky-500 to-brand-500 text-sm font-bold text-white">
                        {initials(d.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{d.name}</p>
                        <p className="truncate text-xs text-slate-500">{d.email}</p>
                        <p className="text-xs text-slate-400">Since {formatDate(d.sharedAt.slice(0, 10), 'd MMM yyyy')}</p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setRemoving(d)} className="text-rose-600! hover:bg-rose-50 hover:text-rose-700!">
                        <UserMinus className="size-4" aria-hidden /> Remove
                      </Button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </section>
        </div>

        <aside className="card h-fit bg-gradient-to-br from-brand-50 to-white p-6" aria-label="What sharing means">
          <span className="grid size-12 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-brand-100">
            <Stethoscope className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-bold">What your doctor sees</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li className="flex gap-3">
              <Eye className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              Your readings and reports: daily, this month and last month.
            </li>
            <li className="flex gap-3">
              <Lock className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              Read-only: they can’t add, change or delete anything.
            </li>
            <li className="flex gap-3">
              <EyeOff className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
              Remove a doctor any time and their access ends immediately.
            </li>
          </ul>
        </aside>
      </div>

      <Modal
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        title="Stop sharing?"
        description={removing ? `${removing.name} will no longer be able to see your readings or reports.` : ''}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setRemoving(null)}>
            Keep sharing
          </Button>
          <Button variant="danger" loading={revoke.isPending} onClick={() => revoke.mutate(removing)}>
            Stop sharing
          </Button>
        </div>
      </Modal>
    </>
  )
}

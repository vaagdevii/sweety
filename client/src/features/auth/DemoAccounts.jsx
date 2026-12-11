import { useState } from 'react'
import { ArrowRight, HeartPulse, Loader2, Stethoscope } from 'lucide-react'
import { cn } from '../../lib/cn'

/** The accounts created by `npm run seed` (server/src/db/seed.js). */
const DEMO_ACCOUNTS = [
  {
    role: 'Patient',
    name: 'Asha Verma',
    email: 'demo@sweety.app',
    password: 'Demo@1234',
    does: 'Log readings and see reports',
    icon: HeartPulse,
    tint: 'bg-brand-600 text-white',
    ring: 'hover:border-brand-300 hover:bg-brand-50/60 focus-visible:border-brand-400',
    link: 'text-brand-700',
  },
  {
    role: 'Doctor',
    name: 'Dr. Meera Iyer',
    email: 'doctor@sweety.app',
    password: 'Doctor@1234',
    does: 'View patients who shared with her',
    icon: Stethoscope,
    tint: 'bg-sky-600 text-white',
    ring: 'hover:border-sky-300 hover:bg-sky-50/60 focus-visible:border-sky-400',
    link: 'text-sky-700',
  },
]

/**
 * "Try a demo account": one card per role. Clicking a card signs in as that account straight
 * away; the login details are shown too, so reviewers know exactly what they are using.
 */
export function DemoAccounts({ onSignIn }) {
  const [busy, setBusy] = useState(null)

  const signIn = async (account) => {
    setBusy(account.email)
    try {
      await onSignIn({ email: account.email, password: account.password })
    } finally {
      setBusy(null)
    }
  }

  return (
    <section aria-labelledby="demo-heading" className="mt-8">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" aria-hidden />
        <h2 id="demo-heading" className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
          Or try a demo account
        </h2>
        <span className="h-px flex-1 bg-slate-200" aria-hidden />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {DEMO_ACCOUNTS.map((a) => {
          const Icon = a.icon
          const loading = busy === a.email
          return (
            <button
              key={a.email}
              type="button"
              onClick={() => signIn(a)}
              disabled={Boolean(busy)}
              aria-label={`Log in as the demo ${a.role.toLowerCase()}, ${a.name}`}
              className={cn(
                'group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 text-left transition disabled:cursor-wait disabled:opacity-70',
                a.ring,
              )}
            >
              <span className="flex items-center gap-3">
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', a.tint)}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">{a.role}</span>
                  <span className="block font-semibold leading-tight text-slate-900">{a.name}</span>
                </span>
              </span>
              <span className="mt-3 text-sm text-slate-600">{a.does}</span>
              <span className="mt-3 rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-slate-500 ring-1 ring-slate-100">
                {a.email}
                <br />
                {a.password}
              </span>
              <span className={cn('mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold', a.link)}>
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden /> Signing in…
                  </>
                ) : (
                  <>
                    Log in as {a.role.toLowerCase()}
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

import { motion } from 'framer-motion'
import { BarChart3, CalendarCheck2, ShieldCheck, Sunrise } from 'lucide-react'
import { Logo } from '../../components/ui/Logo'

const BENEFITS = [
  { icon: CalendarCheck2, text: 'Log four readings a day in seconds' },
  { icon: BarChart3, text: 'Daily, month-to-date and monthly reports' },
  { icon: ShieldCheck, text: 'Private by design: only you see your data' },
]

/** Split screen: brand story on the left (desktop), the form on the right. */
export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-fuchsia-600 p-12 text-white lg:flex lg:flex-col">
        {/* soft decorative drops */}
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-fuchsia-300/20 blur-3xl" aria-hidden />

        <Logo light />
        <div className="relative my-auto max-w-md">
          <h2 className="font-display text-4xl font-extrabold leading-tight text-white">
            Track the sugar,
            <br />
            keep the sweetness.
          </h2>
          <ul className="mt-8 space-y-4">
            {BENEFITS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-brand-50">
                <span className="grid size-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20">
                  <Icon className="size-5" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>

          {/* A sample reading card, so the product is recognisable before signing in */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-12 w-72 rounded-2xl bg-white p-4 text-slate-700 shadow-2xl shadow-brand-900/30"
            aria-hidden
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                <Sunrise className="size-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500">Morning (fasting)</p>
                <p className="font-display text-2xl font-bold text-slate-900">
                  98 <span className="text-sm font-medium text-slate-400">mg/dl</span>
                </p>
              </div>
              <span className="ml-auto rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok">In range</span>
            </div>
          </motion.div>
        </div>
        <p className="relative text-sm text-brand-100">Built for people managing diabetes, one reading at a time.</p>
      </aside>

      <main className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
            <p className="mt-3 font-display text-sm font-semibold text-brand-700">Track the sugar, keep the sweetness.</p>
          </div>
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-slate-500">{footer}</div>}
        </div>
      </main>
    </div>
  )
}

import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, CalendarDays, History, LogOut, Stethoscope, Users } from 'lucide-react'
import { useAuth } from '../features/auth/authContext'
import { Logo } from '../components/ui/Logo'
import { cn } from '../lib/cn'

const NAV = {
  patient: [
    { to: '/', label: 'Today', icon: CalendarDays, end: true },
    { to: '/history', label: 'History', icon: History },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
    { to: '/care-team', label: 'Care team', icon: Stethoscope },
  ],
  doctor: [{ to: '/patients', label: 'Patients', icon: Users }],
}

const initials = (name = '') =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

function Avatar({ name }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-xs font-bold text-white">
      {initials(name)}
    </span>
  )
}

/** Sidebar on desktop, top bar + bottom tab bar on mobile. */
export function AppShell() {
  const { user, logout } = useAuth()
  const items = NAV[user.role] ?? []

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-slate-200/70 bg-white/70 px-4 py-6 backdrop-blur lg:flex">
        <div className="px-2">
          <Logo />
        </div>
        <nav className="mt-10 space-y-1" aria-label="Main">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
                )
              }
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-3">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="text-xs capitalize text-slate-500">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button type="button" onClick={logout} className="flex items-center gap-2 rounded-xl p-1 pr-2 text-sm text-slate-500" aria-label="Log out">
          <Avatar name={user.name} />
          <LogOut className="size-4" aria-hidden />
        </button>
      </header>

      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
        <Outlet />
        <p className="mt-12 text-center text-xs text-slate-400">
          Colour bands use common reference ranges (70–180 mg/dl) and are not medical advice.
        </p>
      </main>

      {/* Mobile bottom tabs */}
      {items.length > 1 && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-30 grid border-t border-slate-200/70 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
          style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}
        >
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn('flex flex-col items-center gap-1 py-2.5 text-xs font-semibold', isActive ? 'text-brand-700' : 'text-slate-400')
              }
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}

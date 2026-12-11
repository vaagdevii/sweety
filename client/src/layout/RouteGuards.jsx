import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'
import { LogoMark } from '../components/ui/Logo'
import { homeFor } from '../lib/routes'

function FullPageLoader() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
      <LogoMark className="size-12 animate-pulse" />
    </div>
  )
}

/** Only signed-in users (optionally of a given role) get through; others go to /login. */
export function RequireAuth({ role }) {
  const { status, user } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <FullPageLoader />
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}

/** Login / register pages: already signed-in users are sent home. */
export function GuestOnly() {
  const { status, user } = useAuth()
  if (status === 'loading') return <FullPageLoader />
  if (status === 'authenticated') return <Navigate to={homeFor(user.role)} replace />
  return <Outlet />
}

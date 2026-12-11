import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AppShell } from './layout/AppShell'
import { GuestOnly, RequireAuth } from './layout/RouteGuards'
import { Skeleton } from './components/ui/Feedback'

// Each page is its own chunk: users download only the screens they open.
const LoginPage = lazy(() => import('./features/auth/LoginPage'))
const RegisterPage = lazy(() => import('./features/auth/RegisterPage'))
const TodayPage = lazy(() => import('./features/readings/TodayPage'))
const HistoryPage = lazy(() => import('./features/readings/HistoryPage'))
const ReportsPage = lazy(() => import('./features/reports/ReportsPage'))
const CareTeamPage = lazy(() => import('./features/sharing/CareTeamPage'))
const PatientsPage = lazy(() => import('./features/doctor/PatientsPage'))
const PatientReportPage = lazy(() => import('./features/doctor/PatientReportPage'))

const page = (Component) => (
  <Suspense fallback={<Skeleton className="h-96" />}>
    <Component />
  </Suspense>
)

const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: page(LoginPage) },
      { path: '/register', element: page(RegisterPage) },
    ],
  },
  {
    element: <RequireAuth role="patient" />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: page(TodayPage) },
          { path: 'history', element: page(HistoryPage) },
          { path: 'reports', element: page(ReportsPage) },
          { path: 'care-team', element: page(CareTeamPage) },
        ],
      },
    ],
  },
  {
    element: <RequireAuth role="doctor" />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: 'patients', element: page(PatientsPage) },
          { path: 'patients/:patientId', element: page(PatientReportPage) },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return <RouterProvider router={router} />
}

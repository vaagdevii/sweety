import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'framer-motion'
import { Toaster } from 'sonner'
import { AuthProvider } from './features/auth/AuthProvider'
import { ServerWakeNotice } from './components/ServerWakeNotice'
import App from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // readings change only through this app, and writes invalidate explicitly
      refetchOnWindowFocus: false,
      retry: (count, error) => error?.status >= 500 && count < 2,
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MotionConfig reducedMotion="user">
          <ServerWakeNotice />
          <App />
          <Toaster position="top-center" richColors closeButton toastOptions={{ className: 'font-sans' }} />
        </MotionConfig>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)

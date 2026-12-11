import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

const API_BASE = import.meta.env.VITE_API_URL || '/api'
const SHOW_AFTER_MS = 2500

/**
 * Free hosting puts the API to sleep when idle; the first request can take up to a minute.
 * Ping the API once on load and, if it is slow to answer, explain the wait instead of
 * letting the first click look broken.
 */
export function ServerWakeNotice() {
  const [waking, setWaking] = useState(false)

  useEffect(() => {
    let done = false
    const timer = setTimeout(() => !done && setWaking(true), SHOW_AFTER_MS)
    fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(90_000) })
      .catch(() => {})
      .finally(() => {
        done = true
        clearTimeout(timer)
        setWaking(false)
      })
    return () => clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence>
      {waking && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="fixed inset-x-0 top-3 z-[60] mx-auto flex w-[min(92vw,28rem)] items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl"
        >
          <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
          <span>
            <strong className="font-semibold">Waking up the demo server…</strong>{' '}
            <span className="text-slate-300">Free hosting sleeps when idle, so this can take up to a minute.</span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

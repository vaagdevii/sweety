import { useId } from 'react'
import { cn } from '../../lib/cn'

export function LogoMark({ className }) {
  // Unique gradient id per instance: with a shared id, a logo inside a hidden (display:none)
  // container would own the definition and every other logo would render without its fill.
  const gradientId = useId()
  return (
    <svg viewBox="0 0 64 64" className={cn('size-9', className)} aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#d946ef" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />
      <path d="M32 13c7 9.5 13 16.6 13 24.2A13 13 0 0 1 19 37.2C19 29.6 25 22.5 32 13z" fill="#fff" />
      <path d="M27 39.5a5.5 5.5 0 0 0 5 5" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Logo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={cn('font-display text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-slate-900')}>
        Sweety
      </span>
    </span>
  )
}

import { useQueries } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { BookOpenText, ExternalLink, HeartPulse } from 'lucide-react'
import { learnApi } from '../../api/endpoints'
import { cn } from '../../lib/cn'
import { learnTopics } from './insights'

const ACCENT = {
  low: 'from-amber-50 ring-amber-100 text-amber-900',
  high: 'from-rose-50 ring-rose-100 text-rose-900',
  glucose: 'from-brand-50 ring-brand-100 text-brand-900',
}
const CHIP = { low: 'bg-amber-100 text-amber-900', high: 'bg-rose-100 text-rose-900', glucose: 'bg-brand-100 text-brand-900' }

/**
 * "Good to know": MedlinePlus articles picked from this month's readings (lows → low blood
 * sugar, highs → high blood sugar). Cards whose content can't be fetched are simply not shown.
 */
export function LearnCards({ points }) {
  const topics = learnTopics(points)
  const results = useQueries({
    queries: topics.map((t) => ({ queryKey: ['learn', t.key], queryFn: () => learnApi.topic(t.key), staleTime: 60 * 60 * 1000 })),
  })
  const cards = topics.map((t, i) => ({ ...t, data: results[i].data })).filter((c) => c.data)
  if (!cards.length) return null

  return (
    <section aria-labelledby="learn-heading">
      <h2 id="learn-heading" className="mb-1 flex items-center gap-2 text-xl font-bold">
        <BookOpenText className="size-5 text-brand-600" aria-hidden /> Good to know
      </h2>
      <p className="mb-4 text-sm text-slate-500">Picked for you from this month’s readings, from MedlinePlus (U.S. National Library of Medicine).</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {cards.map(({ key, reason, data }, i) => (
          <motion.article
            key={key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={cn('flex flex-col rounded-2xl bg-gradient-to-br to-white p-5 ring-1', ACCENT[key])}
          >
            <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{reason}</p>
            <h3 className="mt-1 flex items-center gap-2 text-lg font-bold">
              <HeartPulse className="size-5 shrink-0" aria-hidden /> {data.headline}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{data.summary}</p>
            {data.symptoms.length > 0 && (
              <>
                <p className="mt-4 text-sm font-semibold text-slate-800">Signs to watch for</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {data.symptoms.map((s) => (
                    <li key={s} className={cn('rounded-full px-2.5 py-1 text-xs font-medium', CHIP[key])}>
                      {s}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <a
              href={data.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 self-start py-2 text-sm font-semibold text-brand-700 hover:underline"
            >
              Read the full guide on MedlinePlus <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </motion.article>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-400">General information, not personal medical advice. Talk to your care team about your own targets.</p>
    </section>
  )
}

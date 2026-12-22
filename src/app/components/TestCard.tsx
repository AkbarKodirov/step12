import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Calculator, Clock, Layers, ListChecks, Lock, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ScoreRing, Tilt } from '../../components/motion'
import { openUpgrade } from '../account'

type Kind = 'EBRW' | 'MATH' | 'FULL'
type Labels = { unlock: string; resume: string; restart: string; review: string; start: string }

/** Each subject keeps its own colour: blush for Reading & Writing, sky for Math, both for a full test. */
const LOOK: Record<Kind, { icon: typeof Layers; band: string; ink: string; ring: string }> = {
  EBRW: { icon: BookOpen, band: 'bg-jg-50', ink: 'text-jg-700', ring: 'var(--color-jg-500)' },
  MATH: { icon: Calculator, band: 'bg-sky-50', ink: 'text-sky-700', ring: '#2d8fc4' },
  FULL: { icon: Layers, band: 'bg-gradient-to-r from-jg-50 to-sky-50', ink: 'text-jg-700', ring: 'var(--color-jg-500)' },
}
const TONE = { free: 'bg-emerald-50 text-emerald-700', progress: 'bg-amber-100 text-amber-900', pro: 'bg-amber-100 text-amber-900', new: 'bg-pine text-cream' }

/** One test or exam paper: what it is, how long it takes, your best score in a ring and the next action. */
export function TestCard({ kind, subject, title, sub, minutes, questions, taken, status, score, locked, resumeTo, reviewTo, onStart, labels, delay = 0 }: { kind: Kind; subject: string; title: string; sub?: string; minutes: string; questions: string; taken?: string; status?: { text: string; tone: keyof typeof TONE }; score?: number; locked: boolean; resumeTo?: string; reviewTo?: string; onStart: () => void; labels: Labels; delay?: number }) {
  const { icon: Icon, band, ink, ring } = LOOK[kind]
  // the SAT scale starts at 200 for one section and 400 for both
  const [low, high] = kind === 'FULL' ? [400, 1600] : [200, 800]
  let main: ReactNode
  if (locked)
    main = (
      <button onClick={() => openUpgrade()} className="btn btn-ghost h-11 flex-1 text-[14px]">
        <Lock className="size-4" /> {labels.unlock}
      </button>
    )
  else if (resumeTo)
    main = (
      <>
        <Link to={resumeTo} className="btn btn-dark group/btn h-11 flex-[999] whitespace-nowrap px-3 text-[14px]">
          {labels.resume} <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
        </Link>
        <button onClick={onStart} className="btn btn-ghost h-11 whitespace-nowrap px-3.5 text-[13.5px]">
          {labels.restart}
        </button>
      </>
    )
  else
    main = (
      <button onClick={onStart} className="btn btn-dark group/btn h-11 flex-[999] whitespace-nowrap px-3 text-[14px]">
        {labels.start} <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
      </button>
    )
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, ease: [0.22, 1, 0.36, 1] }}>
      <Tilt className="h-full" max={4}>
        <article className="card card-hover group flex h-full flex-col overflow-hidden">
          <div className={`relative h-20 shrink-0 overflow-hidden px-5 pt-4 ${band}`}>
            <Icon className={`absolute -bottom-6 -right-3 size-28 -rotate-12 opacity-[0.13] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105 ${ink}`} strokeWidth={1.2} aria-hidden="true" />
            <div className="relative flex items-center justify-between gap-2">
              <span className={`inline-flex min-w-0 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-[12px] font-semibold ${ink}`}>
                <Icon className="size-3.5 shrink-0" aria-hidden="true" /> <span className="truncate">{subject}</span>
              </span>
              {status && (
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold ${TONE[status.tone]}`}>
                  {status.tone === 'pro' && <Lock className="size-3" aria-hidden="true" />} {status.text}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <div className="flex items-center sm:min-h-16 justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-serif text-[22px] font-medium leading-tight">{title}</h3>
                {sub && <p className="mt-1 text-[13.5px] text-moss">{sub}</p>}
              </div>
              {score != null && (
                <div role="img" aria-label={`${score} / ${high}`} className="shrink-0">
                  <ScoreRing value={score - low} max={high - low} size={64} stroke={5} color={ring} track="var(--color-soft)">
                    <span className="text-[16px] font-semibold tabular-nums">{score}</span>
                  </ScoreRing>
                </div>
              )}
            </div>
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] tabular-nums text-moss">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden="true" /> {minutes}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ListChecks className="size-3.5" aria-hidden="true" /> {questions}
              </span>
              {taken && (
                <span className="inline-flex items-center gap-1.5">
                  <RotateCcw className="size-3.5" aria-hidden="true" /> {taken}
                </span>
              )}
            </p>
            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              {main}
              {!locked && reviewTo && (
                <Link to={reviewTo} className="btn btn-ghost h-11 grow whitespace-nowrap px-3.5 text-[13.5px]">
                  {labels.review}
                </Link>
              )}
            </div>
          </div>
        </article>
      </Tilt>
    </motion.div>
  )
}

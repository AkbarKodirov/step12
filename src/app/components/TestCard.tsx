import type { ReactNode } from 'react'
import { ArrowRight, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { openUpgrade } from '../account'

type Labels = { unlock: string; resume: string; restart: string; review: string; start: string }

/** One test or exam paper: what it is, how long it takes, your best score and the next action. */
export function TestCard({ subject, title, sub, meta, status, score, scoreOf, locked, resumeTo, reviewTo, onStart, labels }: { subject: string; title: string; sub?: string; meta: string; status?: { text: string; tone: 'free' | 'progress' | 'pro' }; score?: number; scoreOf: 800 | 1600; locked: boolean; resumeTo?: string; reviewTo?: string; onStart: () => void; labels: Labels }) {
  const tone = { free: 'text-emerald-700', progress: 'text-amber-800', pro: 'text-moss' }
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
        <Link to={resumeTo} className="btn btn-dark h-11 flex-1 text-[14px]">
          {labels.resume} <ArrowRight className="size-4" />
        </Link>
        <button onClick={onStart} className="btn btn-ghost h-11 px-3.5 text-[13.5px]">
          {labels.restart}
        </button>
      </>
    )
  else
    main = (
      <button onClick={onStart} className={`btn h-11 flex-1 text-[14px] ${score == null ? 'btn-dark' : 'btn-ghost'}`}>
        {labels.start}
      </button>
    )
  return (
    <article className="card flex h-full flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3 text-[13px]">
        <span className="text-moss">{subject}</span>
        {status && <span className={`font-semibold ${tone[status.tone]}`}>{status.text}</span>}
      </div>
      <div className="mt-1.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[18px] font-semibold leading-snug">{title}</h3>
          {sub && <p className="text-[13.5px] text-moss">{sub}</p>}
        </div>
        {score != null && (
          <p className="shrink-0 text-right leading-none">
            <span className="font-display text-[24px] font-semibold tabular-nums">{score}</span>
            <span className="mt-1 block text-[12px] text-moss">of {scoreOf}</span>
          </p>
        )}
      </div>
      <p className="mt-2 text-[13.5px] tabular-nums text-moss">{meta}</p>
      <div className="mt-auto flex gap-2 pt-4">
        {main}
        {!locked && reviewTo && (
          <Link to={reviewTo} className="btn btn-ghost h-11 px-3.5 text-[13.5px]">
            {labels.review}
          </Link>
        )}
      </div>
    </article>
  )
}

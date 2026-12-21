import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Check, Crown } from 'lucide-react'
import { PRO_FEATURES } from '../../../shared/plans.js'
import { openUpgrade, priceLabel, resetIn, useAccount, type Feature } from '../account'

/** Small "Pro" tag. */
export function ProTag({ className = '' }: { className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded bg-jg-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-jg-700 ${className}`}>
    <Crown className="size-3" /> Pro
  </span>
}

/** Full-page paywall shown instead of a Pro-only page. */
export function ProLock({ title, blurb }: { title: string; blurb: string }) {
  const a = useAccount()
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl">
      <div className="card p-6 sm:p-9">
        <p className="text-[14px] font-semibold text-jg-600">Humo Pro</p>
        <h1 className="page-title mt-1">Included in Pro: {title}</h1>
        <p className="page-lead">{blurb}</p>
        <ul className="mt-6 grid gap-2.5 border-t border-line pt-6 sm:grid-cols-2">
          {PRO_FEATURES.map((f) => (
            <li key={f} className="flex gap-2.5 text-[14.5px]">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-700" /> {f}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <button onClick={() => openUpgrade()} className="btn btn-primary h-12 px-7 text-[15px]">
            Get Pro
          </button>
          <p className="text-[14px] text-moss">
            <span className="font-semibold text-pine">{priceLabel(a)}</span> for {a.billing.days} days, about ${a.billing.priceUsd}
          </p>
        </div>
      </div>
      <Link to="/app/practice" className="card card-hover mt-3 flex items-center gap-4 p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-cream text-pine">
          <BookOpen className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">Keep practicing for free</span>
          <span className="block text-[13px] text-moss">The full question bank stays free: 5,200+ questions with explanations.</span>
        </span>
      </Link>
    </motion.div>
  )
}

/** Card shown in a chat when today's free question is used up. */
export function LimitCard({ feature }: { feature: Feature | 'pro' }) {
  const a = useAccount()
  const what = feature === 'desmos' ? 'Desmos Lab solve' : 'question to Humo'
  return (
    <div className="mt-3 rounded-2xl border border-line-strong bg-card p-4 text-pine">
      <p className="flex items-center gap-2 text-[13.5px] font-semibold">
        <Crown className="size-4 text-jg-600" /> {feature === 'pro' ? 'This is part of Humo Pro' : `That was today's free ${what}`}
      </p>
      <p className="mt-1 text-[13.5px] leading-relaxed text-moss">
        Pro gives you unlimited Humo and Desmos Lab, every practice test and all lessons for {priceLabel(a)} a month.
        {feature !== 'pro' && a.resetAt ? ` Your free ${what} comes back in ${resetIn(a.resetAt)}.` : ''}
      </p>
      <button onClick={() => openUpgrade()} className="btn btn-dark mt-3 h-10 px-4 text-[13.5px]">
        Go Pro
      </button>
    </div>
  )
}

/** "1 free question left today" line above a chat box (Free plan only). */
export function UsageLine({ feature }: { feature: Feature }) {
  const a = useAccount()
  if (a.pro || !a.loaded) return null
  const left = a.left(feature)
  const name = feature === 'desmos' ? 'Desmos Lab solve' : 'Humo question'
  return (
    <div className={`mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl px-3 py-2 text-[12.5px] ${left ? 'bg-soft text-moss' : 'bg-amber-50 text-amber-800'}`}>
      <span className="flex-1">
        {left ? (
          <>
            <b className="text-pine">{left} free {name}{left > 1 ? 's' : ''}</b> left today
          </>
        ) : (
          <>Today's free {name} is used{a.resetAt ? ` · back in ${resetIn(a.resetAt)}` : ''}</>
        )}
      </span>
      <button onClick={() => openUpgrade()} className="inline-flex items-center gap-1 font-semibold text-jg-700 hover:text-jg-600">
        <Crown className="size-3.5" /> Unlimited with Pro
      </button>
    </div>
  )
}

import { KINDS } from '../plan'
import { hello, timeGreeting } from '../greetings'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BookMarked, CheckCircle2, ChevronRight, NotebookPen, Pencil, Play, Target, Trophy } from 'lucide-react'
import { BlitzIcon, DesmosIcon } from '../icons'
import { useAuth } from '../../lib/auth'
import { setStore, today, useStore } from '../store'
import { WORDS } from '../../data/vocab'
import { DailyQuestion } from '../components/DailyQuestion'
import { Mascot } from '../../brand/Mascot'
import { CountUp } from '../../components/motion'

const HumoScene = lazy(() => import('../../three/HumoScene'))

/** true from 1024px up: the Humo tutor card is not mounted on phones, so no 3D runs there */
function useWide() {
  const q = '(min-width: 1024px)'
  const [wide, setWide] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

/** One digit of the countdown: the old one rolls down and out while the new one rolls in from above. */
function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-block h-[1.2em] w-[0.66em] overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.span key={d} className="absolute inset-0 grid place-items-center" initial={{ y: '-100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Countdown({ date }: { date: string | null }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const left = date ? Math.max(0, Math.floor((new Date(date + 'T08:00:00').getTime() - now) / 1000)) : 0
  const units: [number, string][] = [
    [Math.floor(left / 86400), 'days'],
    [Math.floor((left % 86400) / 3600), 'hours'],
    [Math.floor((left % 3600) / 60), 'mins'],
    [left % 60, 'secs'],
  ]
  return (
    <div role="timer" aria-label={units.slice(0, 3).map(([v, l]) => `${v} ${l}`).join(', ')} className="grid grid-cols-4 gap-2">
      {units.map(([v, l]) => {
        const digits = String(v).padStart(2, '0')
        return (
          <div key={l} aria-hidden className={`rounded-[14px] py-3 text-center ${l === 'secs' ? 'bg-jg-50 text-jg-700' : 'bg-soft'}`}>
            <p className="flex justify-center font-display text-[24px] font-semibold leading-none sm:text-[26px]">
              {[...digits].map((d, i) => (
                <Digit key={digits.length - i} d={d} />
              ))}
            </p>
            <p className={`mt-1 text-[11.5px] ${l === 'secs' ? '' : 'text-moss'}`}>{l}</p>
          </div>
        )
      })}
    </div>
  )
}

function EditableScore({ label, value, onSave, accent }: { label: string; value: number | null; onSave: (n: number) => void; accent?: boolean }) {
  const [edit, setEdit] = useState(false)
  const [v, setV] = useState(String(value ?? ''))
  return (
    <div>
      {edit ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const n = Math.round(Number(v) / 10) * 10
            if (n >= 400 && n <= 1600) onSave(n)
            setEdit(false)
          }}
        >
          <input autoFocus type="number" min={400} max={1600} step={10} value={v} onChange={(e) => setV(e.target.value)} onBlur={() => setEdit(false)} className="w-28 rounded-xl border border-line px-3 py-1.5 font-display font-semibold text-[30px] focus:border-jg-500 focus:outline-none" />
        </form>
      ) : (
        <button onClick={() => setEdit(true)} className="group flex items-center gap-2">
          <span className={`font-display font-semibold text-[36px] leading-none tabular-nums ${accent ? 'text-jg-600' : ''}`}>{value ?? '—'}</span>
          <Pencil className="size-3.5 text-moss opacity-50 group-hover:opacity-100" />
        </button>
      )}
      <p className="mt-1.5 text-[13px] text-moss">{label}</p>
    </div>
  )
}

/** One sky over the whole greeting bar: [x %, y %, size px, brightness]. Fixed, so it looks the same on every visit. */
const SKY = Array.from({ length: 150 }, (_, i) => {
  const at = (n: number) => (Math.sin((i + 1) * n) * 43758.5453) % 1
  const [x, y, size, glow] = [12.9898, 78.233, 37.719, 93.989].map((n) => Math.abs(at(n)))
  return { x: x * 100, y: y * 100, size: 1 + size ** 3 * 2.2, glow: 0.3 + glow * 0.6 }
})
const SPARKS = [[33, 14, 11], [53, 76, 14], [56, 24, 9], [64, 84, 10], [94, 16, 12], [97, 72, 9]]

function Sky() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {SKY.map((s, i) => (
        <span key={i} className={`absolute rounded-full bg-[#fff6e0] ${i >= 90 ? 'max-sm:hidden' : ''} ${i % 4 ? '' : 'ns-twinkle'}`} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, opacity: s.glow, animationDelay: `${-(i % 11) * 0.7}s` }} />
      ))}
      {SPARKS.map(([x, y, size], i) => (
        <svg key={x} viewBox="0 0 20 20" className="ns-twinkle absolute max-sm:hidden" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${-i * 0.9}s` }}>
          <path d="M10 0c.8 6 3.2 9 10 10-6.8 1-9.2 4-10 10-.8-6-3.2-9-10-10 6.8-1 9.2-4 10-10Z" fill={i % 2 ? '#ffd1dc' : '#fff6e0'} />
        </svg>
      ))}
    </div>
  )
}

/** Icon colours for the plan list, from the night scene. */
const PLAN_TONES = ['bg-[#c8103f] text-white', 'bg-[#1a7285] text-white', 'bg-[#4a3a72] text-white']

export default function Home() {
  const { user } = useAuth()
  const s = useStore()
  const first = user?.name?.split(' ')[0] ?? 'there'
  const [greeting] = useState(() => hello(first, s.settings.language))
  const hour = new Date().getHours()
  const greet = timeGreeting(hour, s.settings.language)

  const answered = s.attempts.reduce((a, t) => a + t.answers.filter((x) => x.value != null).length, 0) + s.practice.solved
  const correct = s.attempts.reduce((a, t) => a + t.answers.filter((x) => x.correct).length, 0) + s.practice.correct
  const accuracy = answered ? Math.round((correct / answered) * 100) : null
  const last30 = s.activeDays.filter((d) => Date.now() - new Date(d).getTime() < 30 * 86400000).length
  const hours = s.studySeconds / 3600
  const current: number | null = s.profile.current ?? null
  const lastOf = (t: 'EBRW' | 'MATH') => [...s.attempts].reverse().find((a) => a.type === t && a.mode !== 'practice') ?? [...s.attempts].reverse().find((a) => a.type === t)
  const lastRW = lastOf('EBRW')
  const lastM = lastOf('MATH')
  const predicted = lastRW && lastM ? lastRW.scaled + lastM.scaled : null
  const shown = current ?? predicted

  const dueWords = WORDS.filter((w) => {
    const p = s.vocab[w.word]
    return !p || p.due <= Date.now()
  }).length
  const openMistakes = s.mistakes.filter((m) => !m.cleared).length
  const todayIdx = (new Date().getDay() + 6) % 7
  const fromPlan = s.plan?.days[todayIdx]
  const fallback = [
    s.attempts.length === 0
      ? { icon: Trophy, title: 'Take Practice Test 1 in practice mode', sub: 'Your first full test sets your starting score.', to: '/app/tests', done: false }
      : { icon: Trophy, title: 'Full test in exam mode', sub: 'Timed, no hints — like test day.', to: '/app/tests', done: s.attempts.some((a) => new Date(a.finishedAt).toISOString().slice(0, 10) === today()) },
    { icon: BookMarked, title: `Daily 20 words`, sub: `${Math.min(20, dueWords)} words due for review`, to: '/app/vocab', done: dueWords === 0 },
    s.weakSkills[0]
      ? { icon: Target, title: `Drill your weakest skill: ${s.weakSkills[0]}`, sub: 'From your last test — 10 questions with Humo explanations.', to: `/app/practice/run?skills=${encodeURIComponent(s.weakSkills[0])}&status=unsolved&order=random&n=10`, done: false }
      : openMistakes
      ? { icon: NotebookPen, title: `Review ${openMistakes} mistake${openMistakes > 1 ? 's' : ''}`, sub: 'Fix them before they repeat on test day.', to: '/app/mistakes', done: false }
      : { icon: BlitzIcon, title: 'One Blitz run', sub: '60 seconds a question, three lives.', to: '/app/blitz', done: false },
  ]
  const KIND_ICON = { 'drill-rw': Target, 'drill-math': Target, skill: Target, vocab: BookMarked, mistakes: NotebookPen, lesson: BookMarked, blitz: BlitzIcon, test: Trophy, review: Trophy, desmos: DesmosIcon, custom: CheckCircle2 } as const
  const plan = s.plan
    ? (fromPlan ?? []).map((t) => ({ icon: KIND_ICON[t.kind], title: t.title, sub: `${t.min} min · ${KINDS[t.kind].label}`, to: KINDS[t.kind].to(t), done: !!s.planDone[`${today()}:${t.id}`] }))
    : fallback

  const nextIdx = plan.findIndex((t) => !t.done)
  const wide = useWide()

  return (
    <div className="space-y-8">
      {/* Header: today's main action over one continuous sky, with Humo glowing on the right */}
      <section className="relative overflow-hidden rounded-[18px] bg-[#0b1d36] text-white lg:min-h-[15rem]">
        {wide && (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <Suspense fallback={null}>
              <HumoScene layout="banner" bg="#0b1d36" />
            </Suspense>
          </div>
        )}
        <Sky />
        <div className="relative p-6 pr-28 sm:p-8 sm:pr-40 lg:pr-[42%]">
          {!wide && <Mascot pose="hello" className="absolute bottom-3 right-3 size-24 sm:size-32" />}
          <p className="text-[13px] font-medium text-white/75">{greet}</p>
          <h1 className="page-title mt-1.5 max-w-2xl !text-white">{greeting}</h1>
          <p className="page-lead !text-white/80">{s.attempts.length ? "Here is what to do today." : "Let's find your starting score. Take your first practice test and Humo will plan the rest."}</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link to="/app/tests" className="btn btn-primary h-12 px-5 text-[15px]">
              <Play className="size-4 fill-current" />
              {s.attempts.length ? 'Start a practice test' : 'Take your first test'}
            </Link>
            <Link to="/app/humo" className="btn h-12 bg-white/12 px-5 text-[15px] text-white hover:bg-white/20">
              Ask Humo
            </Link>
          </div>
        </div>
        {wide && (
          <Link to="/app/humo" aria-label="Ask Humo, your tutor" className="absolute inset-y-0 right-0 flex w-[42%] items-end justify-end px-6 pb-4 text-[12.5px] text-white/80 hover:text-white">
            Humo, your tutor
          </Link>
        )}
      </section>

      {/* Plan + goal */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card self-start p-5 sm:p-6">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="section-title">Today's plan</h2>
              <p className="mt-0.5 text-[13px] text-moss">{s.plan ? 'From your weekly plan' : s.weakSkills[0] ? 'Based on your last test' : s.attempts.length ? 'Suggested for today' : 'A good first day'}</p>
            </div>
            <Link to="/app/plan" className="text-[13px] font-medium text-jg-600 hover:text-jg-700">
              Weekly plan
            </Link>
          </div>
          {plan.length === 0 && <p className="mt-4 rounded-lg bg-cream p-5 text-center text-[13.5px] text-moss">Rest day in your plan. A light Daily 20 words keeps the streak alive.</p>}
          <ul className="mt-3 divide-y divide-line">
            {plan.map(({ icon: Icon, title, sub, to, done }, i) => (
              <li key={title}>
                <Link to={to} className="group flex items-center gap-3.5 py-3.5">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-[12px] ${done ? 'bg-soft text-moss' : PLAN_TONES[i % PLAN_TONES.length]}`}>{done ? <CheckCircle2 className="size-[18px]" /> : <Icon className="size-[18px]" />}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[14.5px] font-medium ${done ? 'text-moss line-through' : ''}`}>{title}</span>
                    <span className="block text-[12.5px] text-moss">{sub}</span>
                  </span>
                  {i === nextIdx ? <span className="text-[13px] font-semibold text-jg-600">Start</span> : <ChevronRight className="size-4 text-moss/60 transition-transform group-hover:translate-x-0.5" />}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="section-title">Score goal</h2>
          <div className="mt-4 flex flex-wrap items-end gap-x-10 gap-y-4">
            <EditableScore label={current ? 'Your score, entered by you' : predicted ? 'Estimate from your tests' : 'Your score, not entered yet'} value={shown} onSave={(n) => setStore((x) => ({ ...x, profile: { ...x.profile, current: n } }))} />
            <EditableScore label="Your target" value={s.profile.target} accent onSave={(n) => setStore((x) => ({ ...x, profile: { ...x.profile, target: n } }))} />
          </div>
          <p className="mt-4 text-[13px] leading-relaxed">
            {predicted ? (
              <>
                <span className="font-semibold">Estimated SAT: {predicted - 30} to {Math.min(1600, predicted + 30)}</span>
                <span className="text-moss"> from your latest R&W ({lastRW!.scaled}) and Math ({lastM!.scaled}) tests</span>
              </>
            ) : (
              <span className="text-moss">Finish one Reading & Writing test and one Math test to get an estimated SAT score.</span>
            )}
          </p>
          <div className="mt-5 border-t border-line pt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold">Exam countdown</span>
              <input
                type="date"
                value={s.profile.testDate ?? ''}
                min={today()}
                onChange={(e) => setStore((x) => ({ ...x, profile: { ...x.profile, testDate: e.target.value || null } }))}
                className="rounded-lg border border-line bg-card px-2 py-1 text-[12px] text-moss focus:border-jg-500 focus:outline-none"
                aria-label="Exam date"
              />
            </div>
            <div className="mt-3">
              <Countdown date={s.profile.testDate} />
            </div>
            <p className="mt-2.5 text-[12px] text-moss">{s.profile.testDate ? `SAT on ${new Date(s.profile.testDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}` : 'Pick your test date to start the countdown.'}</p>
          </div>
        </div>
      </section>

      {/* One quiet stats row */}
      <section className="card grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x [&>div:nth-child(-n+2)]:border-b [&>div:nth-child(-n+2)]:border-line sm:[&>div:nth-child(-n+2)]:border-b-0">
        {[
          { label: 'Questions solved', value: answered ? <CountUp to={answered} /> : '–' },
          { label: 'Accuracy', value: accuracy != null ? <CountUp to={accuracy} format={(n) => `${Math.round(n)}%`} /> : '–' },
          { label: 'Study time', value: hours ? (hours < 1 ? `${Math.round(hours * 60)} min` : `${hours.toFixed(1)} h`) : '–' },
          { label: 'Active days', value: `${last30} of 30` },
        ].map(({ label, value }) => (
          <div key={label} className="px-5 py-4">
            <p className="text-[12.5px] text-moss">{label}</p>
            <p className="mt-0.5 font-display font-semibold text-[24px] leading-tight tabular-nums">{value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <DailyQuestion />
        <div className="card self-start p-5 sm:p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="section-title">Recent tests</h2>
            <Link to="/app/results" className="text-[13px] font-medium text-jg-600 hover:text-jg-700">
              See all
            </Link>
          </div>
          {s.attempts.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-line p-6 text-center text-[13px] text-moss">No tests yet. Your results will show up here.</div>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {s.attempts
                .slice(-5)
                .reverse()
                .map((a) => (
                  <li key={a.id}>
                    <Link to={`/app/results/${a.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-jg-700">
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium">{a.testName}</span>
                        <span className="text-[12px] capitalize text-moss">
                          {a.mode} mode, {new Date(a.finishedAt).toLocaleDateString()}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block font-display font-semibold text-[20px] tabular-nums">{a.scaled}</span>
                        <span className="text-[11px] text-moss">
                          {a.raw}/{a.total}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  )
}

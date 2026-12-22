import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Globe2, GraduationCap, Rocket, Trophy } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Logo } from '../landing/Landing'
import { Confetti } from '../components/motion'
import { setStore, SKILLS, useStore, type Profile } from './store'
import { DAY_NAMES, generatePlan, KINDS, planMinutes } from './plan'
import { JourneyScene } from './onboarding/JourneyScene'

// College Board dates (US + international), Oct 2026 – Aug 2027
const SAT_DATES = [
  ['2026-11-07', 'Nov 7, 2026'],
  ['2026-12-05', 'Dec 5, 2026'],
  ['2027-03-06', 'Mar 6, 2027'],
  ['2027-05-01', 'May 1, 2027'],
  ['2027-06-05', 'Jun 5, 2027'],
  ['2027-08-28', 'Aug 28, 2027'],
].filter(([d]) => d > new Date().toISOString().slice(0, 10))

const AIMS = [
  { id: 'Top US university', icon: Trophy, sub: 'Ivy League, MIT, Stanford · 1500+', target: 1520 },
  { id: 'Scholarship abroad', icon: Globe2, sub: 'US, UK, Korea, Europe · 1400+', target: 1430 },
  { id: 'University in Uzbekistan', icon: GraduationCap, sub: 'Westminster, INHA, Webster…', target: 1250 },
  { id: 'Just exploring', icon: Rocket, sub: 'See where I stand first', target: 1300 },
]

const LEVELS = [
  { id: 'new' as const, title: "I haven't taken a practice test yet", sub: "Humo will start you with a diagnostic" },
  { id: 'some' as const, title: "I've done some practice tests", sub: 'Tell Humo your latest score' },
  { id: 'retake' as const, title: "I've taken the real SAT", sub: 'Retaking to raise my score' },
]
const STEPS = ['Hello', 'Goal', 'Date', 'Level', 'Focus', 'Week', 'Plan']
const PLAN = STEPS.length - 1
const LETTERS = 'ABCD'

const slide = {
  enter: (d: number) => ({ x: d * 36, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d * -24, opacity: 0 }),
}

const weeksTo = (date: string) => Math.max(1, Math.ceil((new Date(date).getTime() - Date.now()) / (7 * 86400000)))
const hours = (min: number) => Math.round(min / 6) / 10
const longDate = (d: string) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`))
const today = () => new Date().toISOString().slice(0, 10)

/** Unfinished answers stay in this tab, so a refresh does not send the student back to the start. */
const draftKey = (id?: string) => `humo.setup.${id ?? 'me'}`
function readDraft(id?: string): { step: number; p: Partial<Profile> } | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(draftKey(id)) ?? 'null')
    return d && Number.isInteger(d.step) && d.step >= 0 && d.step < PLAN && d.p && typeof d.p === 'object' ? d : null
  } catch {
    return null
  }
}

/** An answer that looks like a choice on the test: a letter, a title and a short note. */
function Answer({ letter, on, onClick, title, sub, icon }: { letter: string; on: boolean; onClick: () => void; title: string; sub: string; icon?: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`setup-answer ${on ? 'on' : ''}`}>
      <span className="setup-letter">{on ? <Check className="size-4" strokeWidth={3} /> : letter}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-semibold leading-snug">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-moss">{sub}</span>
      </span>
      {icon}
    </button>
  )
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="setup-panel block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-[14px] text-moss">{label}</span>
        <span className="font-serif text-[34px] leading-none text-jg-600">{value}</span>
      </span>
      <input type="range" min={min} max={max} step={10} value={value} onChange={(e) => onChange(Number(e.target.value))} className="setup-range" style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} />
      <span className="flex justify-between text-[12px] text-moss" aria-hidden>
        <span>{min}</span>
        <span>{max}</span>
      </span>
    </label>
  )
}

export default function Onboarding() {
  const { user } = useAuth()
  const s = useStore()
  const nav = useNavigate()
  const [draft] = useState(() => readDraft(user?.id))
  const [step, setStep] = useState(draft?.step ?? 0)
  const [dir, setDir] = useState(1)
  const [p, setP] = useState<Profile>(() => ({ ...s.profile, studyDays: s.profile.studyDays ?? [0, 1, 2, 3, 4, 5], minutesPerDay: s.profile.minutesPerDay ?? 60, studyTime: s.profile.studyTime ?? '18:00', focus: s.profile.focus ?? [], ...draft?.p }))
  const page = useRef<HTMLDivElement>(null)
  const [built, setBuilt] = useState(0)
  const first = user?.name?.split(' ')[0]
  const up = (x: Partial<Profile>) => setP((o) => ({ ...o, ...x }))
  const go = (to: number) => {
    setDir(to < step ? -1 : 1)
    if (to === PLAN) setBuilt(0)
    setStep(Math.max(0, Math.min(PLAN, to)))
    page.current?.scrollTo({ top: 0 })
  }
  const plan = useMemo(() => generatePlan(p, []), [p])

  const weeks = p.testDate ? weeksTo(p.testDate) : null
  const gap = p.current ? p.target - p.current : null
  const days = p.studyDays ?? []
  const weekMinutes = days.length * (p.minutesPerDay ?? 60)
  const canNext = [true, !!p.aim, true, !!p.level, true, days.length > 0, true][step]
  const testDay = plan.days.findIndex((d) => d.some((t) => t.kind === 'test'))
  const firstDay = plan.days.findIndex((d) => d.length > 0)

  // what the last step ticks off: the student's own answers, one by one
  const facts = [
    gap != null && gap > 0 ? `From ${p.current} to ${p.target}: ${gap} points to gain` : `Target score: ${p.target}`,
    p.testDate && weeks ? `${weeks} ${weeks === 1 ? 'week' : 'weeks'} until ${longDate(p.testDate)}` : 'No test date yet, so the plan repeats every week',
    p.focus?.length ? `Extra practice: ${p.focus.slice(0, 2).join(', ')}${p.focus.length > 2 ? ` and ${p.focus.length - 2} more` : ''}` : 'A balance of Math and Reading & Writing',
    testDay >= 0 ? `Full practice test every ${DAY_NAMES[testDay]}` : 'Short sessions that fit your days',
    `${days.length} study ${days.length === 1 ? 'day' : 'days'}, about ${hours(planMinutes(plan))} hours a week`,
  ]
  const ready = step === PLAN && built >= facts.length

  useEffect(() => {
    if (step !== PLAN) return
    const t = setInterval(() => setBuilt((b) => b + 1), 480)
    const stop = setTimeout(() => clearInterval(t), 480 * 6)
    return () => {
      clearInterval(t)
      clearTimeout(stop)
    }
  }, [step])

  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey(user?.id), JSON.stringify({ step: Math.min(step, PLAN - 1), p }))
    } catch {
      /* private mode: the draft is only a convenience */
    }
  }, [step, p, user?.id])

  function finish(to: string) {
    try {
      sessionStorage.removeItem(draftKey(user?.id))
    } catch {
      /* nothing to clear */
    }
    setStore((x) => ({ ...x, profile: { ...x.profile, ...p }, plan, onboarded: true, weakSkills: x.weakSkills.length ? x.weakSkills : (p.focus ?? []) }))
    nav(to)
  }

  const pickAim = (i: number) => AIMS[i] && up({ aim: AIMS[i].id, target: AIMS[i].target })
  const pickLevel = (i: number) => LEVELS[i] && up({ level: LEVELS[i].id, current: LEVELS[i].id === 'new' ? null : (p.rw ?? 570) + (p.math ?? 570) })
  const setSection = (k: 'rw' | 'math', v: number) => up({ rw: p.rw ?? 570, math: p.math ?? 570, [k]: v, current: v + (k === 'rw' ? (p.math ?? 570) : (p.rw ?? 570)) })

  // Enter goes on, and A to D pick an answer, like on the test
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      if (e.key === 'Enter' && !el.closest('button, a, input:not([type=range])')) {
        if (step < PLAN && canNext) go(step + 1)
        else if (ready) finish('/app/plan')
        return
      }
      const i = e.key.length === 1 ? LETTERS.indexOf(e.key.toUpperCase()) : -1
      if (i < 0 || el.closest('input:not([type=range])')) return
      if (step === 1) pickAim(i)
      if (step === 3) pickLevel(i)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const says = [
    'Six short questions. Every answer takes us one stop closer.',
    p.aim ? `${p.target} it is. Move the slider and watch the flag.` : 'Where do you want your score to take you?',
    weeks ? `${weeks} ${weeks === 1 ? 'week' : 'weeks'} to go. I will plan around that day.` : 'No date yet? That is fine. You can add it later.',
    gap == null ? 'Be honest. A good plan starts from where you really are.' : gap > 0 ? `${gap} points between you and your goal. Now we know the size of the job.` : 'You are already there. Let’s aim higher.',
    p.focus?.length ? `${p.focus.length} ${p.focus.length === 1 ? 'lantern' : 'lanterns'} lit. I will add extra practice for ${p.focus.length === 1 ? 'it' : 'them'}.` : 'Light a lantern for each skill that feels hard.',
    days.length ? `${days.length} ${days.length === 1 ? 'day' : 'days'}, about ${hours(weekMinutes)} hours a week.` : 'Pick at least one day and I will build around it.',
    ready ? 'We made it. This is your first week.' : 'Putting your answers together…',
  ][step]

  const chip = (on: boolean) => `setup-chip ${on ? 'on' : ''}`

  return (
    <div ref={page} className="home-skin paper fixed inset-0 z-[60] overflow-y-auto bg-cream text-pine">
      <div className="mx-auto flex min-h-svh w-full max-w-[1240px] flex-col px-4 sm:px-8">
        <header className="flex items-center gap-4 py-4 lg:gap-10">
          <Logo />
          <nav aria-label="Setup steps" className="flex flex-1 gap-1.5 sm:gap-2">
            {STEPS.map((name, i) => (
              <button key={name} type="button" disabled={i >= step} onClick={() => go(i)} aria-current={i === step ? 'step' : undefined} aria-label={i < step ? `Back to ${name}` : name} className="setup-step group">
                <span className="setup-track">
                  <motion.span className="block h-full rounded-full bg-jg-500" initial={false} animate={{ width: i < step ? '100%' : i === step ? '50%' : '0%' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
                </span>
                <span className={`hidden text-[12px] lg:block ${i === step ? 'font-semibold text-pine' : 'text-moss'} ${i < step ? 'group-hover:text-jg-600' : ''}`}>{name}</span>
              </button>
            ))}
          </nav>
          {step < PLAN && (
            <button type="button" onClick={() => finish('/app')} className="min-h-11 shrink-0 text-[13.5px] text-moss hover:text-pine">
              Skip<span className="hidden sm:inline"> for now</span>
            </button>
          )}
        </header>

        <div className="grid flex-1 content-start gap-5 pb-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:content-stretch lg:gap-14 lg:pb-8">
          <div className="relative overflow-hidden rounded-[18px] bg-[#0b1d36] lg:max-h-[660px] lg:min-h-[540px] lg:self-center lg:rounded-[24px] lg:h-full">
            <JourneyScene step={step} profile={p} weeks={weeks} ready={ready} className="h-[196px] sm:h-[280px] lg:h-full" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={says} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.22 }} className="setup-says">
                {says}
              </motion.p>
            </AnimatePresence>
            <Confetti fire={ready} />
          </div>

          <main className="flex flex-col lg:py-4">
            <div className="relative flex-1 lg:flex lg:flex-col lg:justify-center">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.div key={step} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}>
                  {step === 0 && (
                    <>
                      <h1 className="setup-title lg:text-[64px]!">
                        Hi{first ? `, ${first}` : ' there'}!
                        <br />
                        <em>Let’s plan your SAT.</em>
                      </h1>
                      <p className="setup-lead">Six short questions. Humo turns your answers into a study week that you can edit, send to Google Calendar, or change just by asking.</p>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <h2 className="setup-title">What is your goal?</h2>
                      <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                        {AIMS.map(({ id, icon: Icon, sub }, i) => (
                          <Answer key={id} letter={LETTERS[i]} on={p.aim === id} onClick={() => pickAim(i)} title={id} sub={sub} icon={<Icon className="hidden size-5 shrink-0 text-jg-600 xl:block" />} />
                        ))}
                      </div>
                      <div className="mt-3">
                        <Slider label="Target score" value={p.target} min={900} max={1600} onChange={(v) => up({ target: v })} />
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <h2 className="setup-title">When is your SAT?</h2>
                      <p className="setup-lead">These are the next Digital SAT dates.</p>
                      <div className="mt-6 grid grid-cols-2 gap-2.5">
                        {SAT_DATES.map(([d, label]) => (
                          <button key={d} type="button" aria-pressed={p.testDate === d} onClick={() => up({ testDate: d })} className={`setup-answer block! ${p.testDate === d ? 'on' : ''}`}>
                            <span className="block font-serif text-[23px] leading-tight">{label.split(',')[0]}</span>
                            <span className="mt-1 block text-[13px] text-moss">
                              {label.split(', ')[1]}, in {weeksTo(d)} weeks
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2.5">
                        <label className={chip(!!p.testDate && !SAT_DATES.some(([d]) => d === p.testDate))}>
                          Other date
                          <input type="date" min={today()} value={p.testDate ?? ''} onChange={(e) => up({ testDate: e.target.value || null })} className="bg-transparent text-[16px] text-pine focus:outline-none sm:text-[14px]" />
                        </label>
                        <button type="button" aria-pressed={p.testDate == null} onClick={() => up({ testDate: null })} className={chip(p.testDate == null)}>
                          I haven’t decided yet
                        </button>
                      </div>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <h2 className="setup-title">Where are you now?</h2>
                      <div className="mt-6 grid gap-2.5">
                        {LEVELS.map((l, i) => (
                          <Answer key={l.id} letter={LETTERS[i]} on={p.level === l.id} onClick={() => pickLevel(i)} title={l.title} sub={l.sub} />
                        ))}
                      </div>
                      <AnimatePresence initial={false}>
                        {p.level && p.level !== 'new' && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                            <div className="grid gap-2.5 pt-3 sm:grid-cols-2">
                              <Slider label="Reading & Writing" value={p.rw ?? 570} min={200} max={800} onChange={(v) => setSection('rw', v)} />
                              <Slider label="Math" value={p.math ?? 570} min={200} max={800} onChange={(v) => setSection('math', v)} />
                            </div>
                            <p className="mt-3 flex min-h-9 flex-wrap items-center gap-x-3 text-[14.5px] text-moss">
                              <span>
                                Total <b className="text-pine">{p.current}</b>, goal <b className="text-pine">{p.target}</b>
                              </span>
                              {gap != null && gap <= 0 && p.target < 1600 && (
                                <button type="button" onClick={() => up({ target: Math.min(1600, (p.current ?? p.target) + 50) })} className="min-h-9 font-semibold text-jg-600 underline underline-offset-4">
                                  Raise the goal to {Math.min(1600, (p.current ?? p.target) + 50)}
                                </button>
                              )}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}

                  {step === 4 && (
                    <>
                      <h2 className="setup-title">What feels hardest?</h2>
                      <p className="setup-lead">Pick as many as you like, or none. Your test results will sharpen this later.</p>
                      {(
                        [
                          ['Reading & Writing', SKILLS.slice(0, 8)],
                          ['Math', SKILLS.slice(8)],
                        ] as const
                      ).map(([group, list]) => (
                        <div key={group} className="mt-5" role="group" aria-label={group}>
                          <p className="text-[13.5px] font-semibold">{group}</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {list.map((sk) => {
                              const on = !!p.focus?.includes(sk)
                              return (
                                <button key={sk} type="button" aria-pressed={on} onClick={() => up({ focus: on ? p.focus!.filter((x) => x !== sk) : [...(p.focus ?? []), sk] })} className={chip(on)}>
                                  {sk}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </>
                  )}

                  {step === 5 && (
                    <>
                      <h2 className="setup-title">When can you study?</h2>
                      <p className="mt-6 text-[13.5px] font-semibold">Days</p>
                      <div className="mt-2 grid grid-cols-7 gap-1.5 sm:gap-2">
                        {DAY_NAMES.map((d, i) => {
                          const on = days.includes(i)
                          return (
                            <button key={d} type="button" aria-pressed={on} aria-label={d} onClick={() => up({ studyDays: on ? days.filter((x) => x !== i) : [...days, i].sort() })} className={`${chip(on)} justify-center px-0!`}>
                              {d.slice(0, 3)}
                            </button>
                          )
                        })}
                      </div>
                      <p className="mt-5 text-[13.5px] font-semibold">Time each day</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {[30, 45, 60, 90, 120].map((m) => (
                          <button key={m} type="button" aria-pressed={p.minutesPerDay === m} onClick={() => up({ minutesPerDay: m })} className={chip(p.minutesPerDay === m)}>
                            {m < 60 ? `${m} min` : `${m / 60} h`}
                          </button>
                        ))}
                      </div>
                      <label className="mt-5 block text-[13.5px] font-semibold">
                        Usual start time
                        <input type="time" value={p.studyTime} onChange={(e) => up({ studyTime: e.target.value })} className="field mt-2 block max-w-44 font-normal" />
                      </label>
                      <p className="mt-4 text-[14.5px] text-moss">
                        {days.length === 0 ? 'Choose at least one day to go on.' : weeks ? `That is about ${Math.round((weekMinutes * weeks) / 60)} hours of study before test day.` : `That is about ${hours(weekMinutes)} hours a week.`}
                      </p>
                    </>
                  )}

                  {step === PLAN && (
                    <>
                      <h2 className="setup-title" aria-live="polite">
                        {ready ? (
                          <>
                            Your plan <em>is ready.</em>
                          </>
                        ) : (
                          'Building your plan'
                        )}
                      </h2>
                      <ul className="mt-5 space-y-2">
                        {facts.map((f, i) => (
                          <li key={i} className={`flex items-center gap-3 text-[15px] transition-opacity duration-300 ${i <= built ? '' : 'opacity-30'}`}>
                            <span className={`grid size-6 shrink-0 place-items-center rounded-full transition-colors ${i < built ? 'bg-jg-500 text-[#fff]' : 'bg-soft'}`}>
                              {i < built ? <Check className="size-3.5" strokeWidth={3} /> : i === built ? <span className="size-3 animate-spin rounded-full border-2 border-jg-300 border-t-transparent" /> : null}
                            </span>
                            {f}
                          </li>
                        ))}
                      </ul>
                      <motion.div initial={false} animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} aria-hidden={!ready} className="setup-panel mt-5">
                        <div className="grid grid-cols-7 gap-1.5">
                          {plan.days.map((d, i) => (
                            <div key={i} title={d.map((t) => t.title).join('\n') || 'Free day'}>
                              <p className="text-center text-[12px] text-moss">{DAY_NAMES[i].slice(0, 3)}</p>
                              <div className="mt-1.5 flex h-24 flex-col gap-1">
                                {d.length === 0 && <span className="h-1.5 rounded bg-soft" />}
                                {ready && d.map((t, j) => <motion.span key={j} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.15 + i * 0.06 + j * 0.05, duration: 0.35 }} style={{ height: `${Math.max(8, Math.min(100, (t.min / Math.max(70, p.minutesPerDay ?? 60)) * 88))}%`, originY: 0 }} className={`block rounded-[5px] ${KINDS[t.kind].color}`} />)}
                              </div>
                            </div>
                          ))}
                        </div>
                        {firstDay >= 0 && (
                          <p className="mt-3 border-t border-line pt-3 text-[14px] leading-snug">
                            <b>{DAY_NAMES[firstDay]}:</b> {plan.days[firstDay].map((t) => `${t.title} (${t.min} min)`).join(', ')}
                          </p>
                        )}
                      </motion.div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="setup-actions">
              {step > 0 && (
                <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-12 items-center gap-2 pr-3 text-[14.5px] text-moss hover:text-pine">
                  <ArrowLeft className="size-4" /> Back
                </button>
              )}
              {step < PLAN ? (
                <>
                  <button type="button" disabled={!canNext} onClick={() => go(step + 1)} className={`home-button ${step ? 'order-2' : ''}`}>
                    {step === 0 ? 'Start' : step === PLAN - 1 ? 'Build my plan' : 'Continue'} <ArrowRight className="size-4" />
                  </button>
                  <span className={`setup-key ${step ? 'order-1' : ''}`}>
                    or press <kbd>Enter</kbd>
                  </span>
                </>
              ) : (
                <div className="ml-auto flex items-center gap-2 sm:gap-5">
                  <button type="button" disabled={!ready} onClick={() => finish('/app')} className="min-h-12 px-2 text-[14.5px] font-semibold disabled:opacity-40">
                    Dashboard
                  </button>
                  <button type="button" disabled={!ready} onClick={() => finish('/app/plan')} className="home-button">
                    Open my plan <ArrowRight className="size-4" />
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

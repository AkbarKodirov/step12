import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Highlighter, Bookmark, Calculator, Check, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, LogOut, Save, Sigma, X } from 'lucide-react'
import { clearRun, getStore, isCorrect, isPaperRun, loadTest, markActive, saveRun, scaleSection, sectionOf, setStore, useAsync, type Attempt, type Mode, type RunAns, type SavedRun, type Test, type TestQuestion } from '../store'
import { HumoExplain } from '../components/HumoExplain'
import { Highlightable } from '../components/Highlightable'
import { clearHighlights } from '../highlights'
import { RichText } from '../components/RichText'
import { Figure, figureOf } from '../components/Figure'
import { ReferenceSheet } from '../components/ReferenceSheet'
import { askHumo, questionPayload } from '../humo'
import { useAuth } from '../../lib/auth'

const LETTERS = ['A', 'B', 'C', 'D']

export function QuestionBody({ q, className = '' }: { q: TestQuestion; className?: string }) {
  // Question text is authored by Humo AI and bundled with the app: HTML (line breaks, tables) is rendered, and a figure image is shown above the text.
  const html = /<[a-z][^>]*>/i.test(q.question)
  const figure = figureOf(q).question
  return (
    <div className={className}>
      {figure && <Figure src={figure} />}
      {html ? (
        <div className="prose-q math-q whitespace-pre-wrap text-[16.5px] font-medium leading-relaxed" dangerouslySetInnerHTML={{ __html: q.question }} />
      ) : (
        <p className="whitespace-pre-wrap text-[16.5px] font-medium leading-relaxed">{q.question}</p>
      )}
    </div>
  )
}

export function Passage({ html }: { html: string }) {
  // Content is authored by Humo AI and bundled with the app.
  return <div className="prose-q font-serif text-[17px] leading-[1.75] text-pine" dangerouslySetInnerHTML={{ __html: html }} />
}

type Ans = RunAns

/** The 10-minute break between Reading & Writing and Math on a full test. */
const BREAK_SECONDS = 10 * 60
/** sessionStorage flag: which test is on screen right now, so a reload can resume it */
const LIVE_KEY = 'humo-live-test'

export default function TakeTest() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  // a page reload mid-test (the live flag is still set) picks the saved run back up, and the clock kept running meanwhile
  const reloaded = !!id && sessionStorage.getItem(LIVE_KEY) === id
  const saved = useMemo(() => {
    const run = params.get('resume') || reloaded ? getStore().runs?.[id] ?? null : null
    if (!run || !reloaded || run.mode === 'practice' || run.saved) return run
    const gone = Math.max(0, Math.round((Date.now() - run.savedAt) / 1000))
    return run.phase === 'break' ? { ...run, breakLeft: (run.breakLeft ?? BREAK_SECONDS) - gone } : { ...run, left: run.left - gone }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  // a full test is always exam rules; a resumed test keeps the mode it was started in
  const mode: Mode = saved?.mode ?? (id.includes('+') ? 'exam' : (params.get('mode') as Mode) || 'exam')
  const { data: test, error } = useAsync(() => loadTest(id), [id])
  if (error) return <p className="p-10 text-center text-red-600">{error}</p>
  if (!test)
    return (
      <div className="grid min-h-svh place-items-center">
        <span className="size-7 animate-spin rounded-full border-2 border-jg-500 border-t-transparent" />
      </div>
    )
  return <Runner test={test} mode={mode} resume={saved} />
}

function HintButton({ q, value }: { q: TestQuestion; value: string | null }) {
  const { token } = useAuth()
  const [hint, setHint] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => setHint(null), [q])
  async function get() {
    setBusy(true)
    const p = questionPayload(q, value)
    try {
      setHint(
        (await askHumo(
          [{ role: 'user', text: `Give me ONE short hint (max 2 sentences) for this question. Do NOT reveal the answer or say which letter is correct. No Desmos screen block.\n${p.passage ? `Text: ${p.passage}\n` : ''}Question: ${p.question}\n${p.options.join('\n')}${p.chosen ? `\nI'm leaning towards ${p.chosen}.` : ''}` }],
          token,
        )).reply,
      )
    } catch (e) {
      setHint((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="mt-3">
      {!hint ? (
        <button onClick={get} disabled={busy} className="inline-flex items-center gap-2 text-[13px] font-medium text-jg-700 hover:text-jg-600 disabled:opacity-60">
          <img src="/brand/humo-mark.svg?v=humo5" alt="" className="size-5 rounded-md" /> {busy ? 'Humo is thinking…' : 'Get a hint from Humo'}
        </button>
      ) : (
        <div className="flex gap-2.5 rounded-xl border border-jg-500/25 bg-jg-50 p-3 text-[13.5px]">
          <img src="/brand/humo-mark.svg?v=humo5" alt="" className="size-6 shrink-0 rounded-md" />
          <div>
            <RichText text={hint} />
          </div>
        </div>
      )}
    </div>
  )
}

type XL = 'en' | 'ru' | 'uz'
/** The Quit and resume later texts, in the student's language. */
const EXIT_T: Record<XL, { btn: string; btnShort: string; title: string; body: string; save: string; submit: string; quit: string; keep: string }> = {
  en: {
    btn: 'Quit & resume later',
    btnShort: 'Quit',
    title: 'Quit this test?',
    body: 'Quit and resume later keeps your answers and your timer. Open it again from In progress and you start exactly here. Or submit now and see your score for what you answered.',
    save: 'Quit and resume later',
    submit: 'Submit and see results',
    quit: 'Quit without saving',
    keep: 'Keep going',
  },
  ru: {
    btn: 'Выйти и продолжить позже',
    btnShort: 'Выйти',
    title: 'Выйти из теста?',
    body: 'Если выйти и продолжить позже, ваши ответы и таймер сохранятся. Откройте тест из раздела «В процессе» и продолжите с этого места. Или завершите сейчас и посмотрите результат по тем вопросам, на которые вы ответили.',
    save: 'Выйти и продолжить позже',
    submit: 'Завершить и посмотреть результат',
    quit: 'Выйти без сохранения',
    keep: 'Продолжить тест',
  },
  uz: {
    btn: 'Chiqish va keyin davom etish',
    btnShort: 'Chiqish',
    title: 'Testdan chiqasizmi?',
    body: "Chiqib, keyin davom etsangiz, javoblaringiz va taymeringiz saqlanadi. «Jarayonda» bo'limidan oching va aynan shu joydan davom eting. Yoki hozir topshirib, javob bergan savollaringiz bo'yicha natijani ko'ring.",
    save: 'Chiqish va keyin davom etish',
    submit: "Topshirish va natijani ko'rish",
    quit: 'Saqlamasdan chiqish',
    keep: 'Davom etish',
  },
}

function Runner({ test, mode, resume }: { test: Test; mode: Mode; resume: SavedRun | null }) {
  const nav = useNavigate()
  const xt = EXIT_T[getStore().settings?.language ?? 'en'] ?? EXIT_T.en
  // highlights last for this test only (like Bluebook)
  useEffect(() => {
    clearHighlights()
    return clearHighlights
  }, [test.id])
  const timed = mode !== 'practice'
  const full = !!test.parts
  const perModuleOf = (m: number) => (sectionOf(test, m) === 'MATH' ? 35 : 32) * 60 * (mode === 'sprint' ? 0.7 : 1)
  // a saved test only comes back if it still matches the test's shape
  const saved = resume && resume.answers.length === test.modules.length && resume.answers.every((row, i) => row.length === test.modules[i].questions.length) && resume.mod < test.modules.length ? resume : null

  const [mod, setMod] = useState(saved?.mod ?? 0)
  const [idx, setIdx] = useState(saved ? Math.min(saved.idx, test.modules[saved.mod].questions.length - 1) : 0)
  const [answers, setAnswers] = useState<Ans[][]>(() => saved?.answers ?? test.modules.map((m) => m.questions.map(() => ({ value: null, flagged: false, seconds: 0, checked: false, struck: [] }))))
  const perModule = perModuleOf(mod)
  const [left, setLeft] = useState(Math.round(saved ? saved.left : perModule))
  const [breakLeft, setBreakLeft] = useState(saved?.breakLeft ?? BREAK_SECONDS)
  const [hideTimer, setHideTimer] = useState(false)
  const [eliminate, setEliminate] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [phase, setPhase] = useState<'question' | 'review' | 'break'>(saved?.phase ?? 'question')
  const [confirmExit, setConfirmExit] = useState(false)
  const [calc, setCalc] = useState(false)
  const [refSheet, setRefSheet] = useState(false)
  const closeRefSheet = useCallback(() => setRefSheet(false), [])
  const [annotate, setAnnotate] = useState(true)
  const section = sectionOf(test, mod)
  const isRW = section !== 'MATH'
  // on a full test the break comes after Reading & Writing (end of module 2), not after every module
  const sectionBreak = full && mod === test.parts![0].modules - 1
  const started = useRef(saved?.startedAt ?? Date.now())
  const qStart = useRef(Date.now())

  const questions = test.modules[mod].questions
  const q = questions[idx]
  const a = answers[mod][idx]

  const patch = useCallback(
    (p: Partial<Ans>, m = mod, i = idx) => setAnswers((all) => all.map((row, mi) => (mi !== m ? row : row.map((x, qi) => (qi !== i ? x : { ...x, ...p }))))),
    [mod, idx],
  )

  // time spent per question
  const commitTime = useCallback(() => {
    const now = Date.now()
    const dt = Math.round((now - qStart.current) / 1000)
    qStart.current = now
    if (phase === 'question') setAnswers((all) => all.map((row, mi) => (mi !== mod ? row : row.map((x, qi) => (qi !== idx ? x : { ...x, seconds: x.seconds + dt })))))
  }, [mod, idx, phase])

  const go = (i: number) => {
    commitTime()
    setIdx(i)
    setNavOpen(false)
    setPhase('question')
  }

  const finished = useRef(false)
  const finish = useCallback(
    (final: Ans[][]) => {
      finished.current = true
      const parts = test.parts ?? [{ id: test.id, name: test.name, type: test.type, modules: test.modules.length }]
      const fullId = test.parts ? Math.random().toString(36).slice(2, 10) : undefined
      const finishedAt = Date.now()
      let offset = 0
      const made = parts.map((part) => {
        const base = offset
        offset += part.modules
        const flat = test.modules.slice(base, base + part.modules).flatMap((m, k) =>
          m.questions.map((qq, qi) => {
            const x = final[base + k][qi]
            return { module: k, index: qi, value: x.value, correct: isCorrect(qq, x.value), seconds: x.seconds, flagged: x.flagged }
          }),
        )
        const raw = flat.filter((x) => x.correct).length
        const attempt: Attempt = {
          id: Math.random().toString(36).slice(2, 10),
          testId: part.id,
          testName: part.name,
          type: part.type,
          mode,
          startedAt: started.current,
          finishedAt,
          answers: flat,
          raw,
          total: flat.length,
          scaled: scaleSection(raw, flat.length),
          ...(fullId ? { fullId } : {}),
        }
        return { attempt, flat }
      })
      setStore((s) => {
        let mistakes = s.mistakes
        for (const { attempt, flat } of made) {
          const tid = attempt.testId
          mistakes = [
            ...mistakes.filter((m) => !flat.some((f) => f.correct && m.key === `${tid}:${f.module}:${f.index}`)),
            ...flat
              .filter((f) => !f.correct && !mistakes.some((m) => m.key === `${tid}:${f.module}:${f.index}` && !m.cleared))
              .map((f) => ({ key: `${tid}:${f.module}:${f.index}`, testId: tid, module: f.module, index: f.index, addedAt: Date.now(), cleared: false })),
          ]
        }
        return { ...s, attempts: [...s.attempts, ...made.map((m) => m.attempt)], mistakes }
      })
      clearRun(test.id)
      markActive(final.flat().reduce((n, x) => n + x.seconds, 0), 'test', test.parts ? undefined : test.type)
      nav(`/app/results/${made[0].attempt.id}`, { replace: true })
    },
    [mode, nav, test],
  )

  const endModule = useCallback(() => {
    commitTime()
    if (mod < test.modules.length - 1) {
      setBreakLeft(BREAK_SECONDS)
      setPhase('break')
    } else {
      setAnswers((final) => {
        queueMicrotask(() => finish(final))
        return final
      })
    }
  }, [commitTime, finish, mod, test.modules.length])

  const startNextModule = useCallback(() => {
    setMod((m) => m + 1)
    setIdx(0)
    setLeft(Math.round(perModuleOf(mod + 1)))
    setPhase('question')
    qStart.current = Date.now()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mod, mode, test])

  // timer
  useEffect(() => {
    if (!timed || phase === 'break') return
    const t = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [timed, phase, mod])
  useEffect(() => {
    if (timed && left <= 0 && phase !== 'break') endModule()
  }, [left, timed, phase, endModule])
  // the 10-minute break between sections counts down and then starts Math by itself
  useEffect(() => {
    if (phase !== 'break' || !sectionBreak) return
    const t = setInterval(() => setBreakLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [phase, sectionBreak])
  useEffect(() => {
    if (phase === 'break' && sectionBreak && breakLeft <= 0) startNextModule()
  }, [phase, sectionBreak, breakLeft, startNextModule])

  // Save and exit / autosave: the whole state goes to the student's saved progress, so they continue exactly here
  const snap = useRef<SavedRun | null>(null)
  const dirty = useRef(false)
  snap.current = { testId: test.id, name: test.name, type: full ? 'FULL' : test.type, mode, mod, idx, left, phase, ...(phase === 'break' ? { breakLeft } : {}), answers, startedAt: started.current, savedAt: 0, totalQuestions: test.modules.reduce((n, m) => n + m.questions.length, 0) }
  // first save right away, so a reload before any answer still keeps the clock
  useEffect(() => {
    sessionStorage.setItem(LIVE_KEY, test.id)
    const fresh = !getStore().runs?.[test.id]
    if (fresh && snap.current) saveRun({ ...snap.current, savedAt: Date.now() })
    return () => {
      sessionStorage.removeItem(LIVE_KEY)
      // leaving the page without doing anything shouldn't leave a phantom "in progress" test behind
      if (fresh && !dirty.current && !finished.current) clearRun(test.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [test.id])
  const persist = useCallback((explicit = false) => {
    if (finished.current || !snap.current || (!explicit && !dirty.current)) return
    const sp = snap.current
    // add the time spent on the question on screen right now
    const extra = sp.phase === 'question' ? Math.round((Date.now() - qStart.current) / 1000) : 0
    const answers = extra ? sp.answers.map((row, mi) => (mi !== sp.mod ? row : row.map((x, qi) => (qi !== sp.idx ? x : { ...x, seconds: x.seconds + extra })))) : sp.answers
    saveRun({ ...sp, answers, savedAt: Date.now(), ...(explicit ? { saved: true } : {}) })
  }, [])
  useEffect(() => {
    if (!dirty.current && !(answers.some((r) => r.some((x) => x.value != null || x.flagged)) || idx > 0 || mod > 0)) return
    dirty.current = true
    const t = setTimeout(() => persist(), 700)
    return () => clearTimeout(t)
  }, [answers, mod, idx, phase, persist])
  useEffect(() => {
    const t = setInterval(() => persist(), 15000)
    const hide = () => document.visibilityState === 'hidden' && persist()
    const leave = () => persist()
    window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearInterval(t)
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [persist])

  // keyboard: arrows to move, A–D to answer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'question' || (e.target as HTMLElement).tagName === 'INPUT') return
      if (e.key === 'ArrowRight' && idx < questions.length - 1) go(idx + 1)
      if (e.key === 'ArrowLeft' && idx > 0) go(idx - 1)
      const k = 'abcd'.indexOf(e.key.toLowerCase())
      if (k >= 0 && q.format === 'mc' && !(mode === 'practice' && a.checked)) patch({ value: String(k) })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // leaving mid-test loses progress
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const mm = String(Math.max(0, Math.floor(left / 60))).padStart(2, '0')
  const ss = String(Math.max(0, left % 60)).padStart(2, '0')
  const answeredCount = answers[mod].filter((x) => x.value != null && x.value !== '').length
  const passageFigure = figureOf(q).passage
  const hasPassage = !!q.passage || !!passageFigure

  const locked = mode === 'practice' && a.checked
  const sectionLabel = section === 'MATH' ? 'Math' : 'Reading and Writing'
  const modNum = full ? (mod % 2) + 1 : mod + 1
  const pageAfterExit = isPaperRun(test.id) ? '/app/papers' : '/app/tests'
  const saveAndExit = () => {
    commitTime()
    persist(true)
    finished.current = true
    nav(`${pageAfterExit}?view=progress`, { replace: true })
  }

  const body = (() => {
    if (phase === 'break' && sectionBreak) {
      const bm = String(Math.max(0, Math.floor(breakLeft / 60))).padStart(2, '0')
      const bs = String(Math.max(0, breakLeft % 60)).padStart(2, '0')
      return (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-lg px-6 py-16 text-center">
          <motion.img src="/brand/humo-mark.svg?v=humo5" alt="" className="mx-auto size-16 rounded-2xl shadow-lg shadow-jg-500/20" animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
          <h2 className="display mt-6 text-[32px]">Reading and Writing done</h2>
          <p className="mt-2 text-[15px] text-moss">Take your 10-minute break, just like on test day. Stand up, drink some water, and rest your eyes.</p>
          <p className="mt-6 font-mono text-[54px] font-semibold tabular-nums" role="timer" aria-label="Break time left">
            {bm}:{bs}
          </p>
          <p className="mt-1 text-[13px] text-moss">Math starts by itself when the break ends. Module 1 and Module 2 are {Math.round(perModuleOf(mod + 1) / 60)} minutes each, with the Desmos calculator and the reference sheet.</p>
          <button onClick={startNextModule} className="btn btn-dark mt-7 h-12 px-8 text-[15px]">
            Skip the break and start Math
          </button>
          <button onClick={() => setConfirmExit(true)} className="mx-auto mt-3 flex items-center gap-1.5 text-[13px] text-moss hover:text-pine">
            <Save className="size-4" /> {xt.save}
          </button>
        </motion.div>
      )
    }
    if (phase === 'break')
      return (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-lg px-6 py-20 text-center">
          <motion.img src="/brand/humo-mark.svg?v=humo5" alt="" className="mx-auto size-16 rounded-2xl shadow-lg shadow-jg-500/20" animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
          <h2 className="display mt-6 text-[34px]">Module {modNum} done</h2>
          <p className="mt-3 text-[15px] text-moss">
            {mode === 'practice' ? 'Take a breath, then continue to the next module.' : `Module ${modNum + 1} starts with a fresh ${Math.round(perModuleOf(mod + 1) / 60)}-minute timer. On test day you get a 10-minute break between sections, not between modules — so keep going while you're warm.`}
          </p>
          <button onClick={startNextModule} className="btn btn-dark mt-8 h-12 px-8 text-[15px]">
            Start module {modNum + 1}
          </button>
        </motion.div>
      )
    if (phase === 'review')
      return (
        <div className="mx-auto max-w-3xl px-6 py-12">
          <h2 className="display text-center text-[32px]">Check your work</h2>
          <p className="mt-2 text-center text-[14px] text-moss">
            {answeredCount} of {questions.length} answered. Click a question to go back to it.
          </p>
          <div className="card mt-8 p-6">
            <div className="flex flex-wrap items-center justify-center gap-5 text-[12px] text-moss">
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded border border-dashed border-moss" /> Unanswered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded bg-pine" /> Answered
              </span>
              <span className="flex items-center gap-1.5">
                <Bookmark className="size-3 fill-red-500 text-red-500" /> For review
              </span>
            </div>
            <div className="mt-6 grid grid-cols-6 gap-2 sm:grid-cols-9">
              {answers[mod].map((x, i) => (
                <button key={i} onClick={() => go(i)} className={`relative grid aspect-square place-items-center rounded-lg text-[14px] font-semibold tabular-nums ${x.value != null && x.value !== '' ? 'bg-pine text-cream' : 'border border-dashed border-moss/60 text-pine'}`}>
                  {i + 1}
                  {x.flagged && <Bookmark className="absolute -right-1 -top-1.5 size-4 fill-red-500 text-red-500" />}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-8 flex justify-center gap-3">
            <button onClick={() => setPhase('question')} className="btn btn-ghost h-11 px-6 text-[14px]">
              Back to questions
            </button>
            <button onClick={endModule} className="btn btn-dark h-11 px-6 text-[14px]">
              {sectionBreak ? 'Submit Reading and Writing' : mod < test.modules.length - 1 ? `Submit module ${modNum}` : 'Submit test'}
            </button>
          </div>
        </div>
      )
    return null
  })()

  return (
    <div className="flex min-h-svh flex-col" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-line bg-card">
        <div className="grid h-16 grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold">
              Section {section === 'MATH' ? 2 : 1}, Module {modNum}: {sectionLabel}
            </p>
            <p className="truncate text-[12px] capitalize text-moss">
              {test.name} · {full ? 'full test' : `${mode} mode`}
            </p>
          </div>
          <div className="flex flex-col items-center">
            {phase === 'break' ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[12px] font-semibold text-amber-900">On a break</span>
            ) : timed ? (
              <>
                <span className={`font-mono text-[20px] font-semibold tabular-nums ${hideTimer ? 'invisible' : ''} ${left < 300 ? 'animate-pulse text-red-600' : ''}`}>
                  {mm}:{ss}
                </span>
                <button onClick={() => setHideTimer((h) => !h)} className="flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-[11px] text-moss hover:bg-cream">
                  {hideTimer ? <Eye className="size-3" /> : <EyeOff className="size-3" />} {hideTimer ? 'Show' : 'Hide'}
                </button>
              </>
            ) : (
              <span className="rounded-full bg-jg-50 px-3 py-1 text-[12px] font-semibold text-jg-700">Practice · untimed</span>
            )}
          </div>
          <div className="flex justify-end gap-1.5">
            {section === 'MATH' && (
              <>
                <button onClick={() => setCalc((v) => !v)} aria-pressed={calc} title="Desmos calculator" className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold ${calc ? 'border-pine bg-pine text-cream' : 'border-line text-moss hover:bg-cream'}`}>
                  <Calculator className="size-4" /> <span className="hidden lg:inline">Calculator</span>
                </button>
                <button onClick={() => setRefSheet((v) => !v)} aria-pressed={refSheet} title="Reference sheet" className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold ${refSheet ? 'border-pine bg-pine text-cream' : 'border-line text-moss hover:bg-cream'}`}>
                  <Sigma className="size-4" /> <span className="hidden lg:inline">Reference</span>
                </button>
              </>
            )}
            {isRW && (
              <button onClick={() => setAnnotate((v) => !v)} aria-pressed={annotate} title="Highlights & notes: select text in the passage" className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold ${annotate ? 'border-amber-300 bg-amber-100 text-amber-900' : 'border-line text-moss hover:bg-cream'}`}>
                <Highlighter className="size-4" /> <span className="hidden lg:inline">Highlight</span>
              </button>
            )}
            <button
              onClick={() => setEliminate((v) => !v)}
              aria-pressed={eliminate}
              title="Answer eliminator"
              className={`hidden h-9 items-center rounded-lg border px-2.5 text-[12px] font-semibold line-through sm:flex ${eliminate ? 'border-pine bg-pine text-cream' : 'border-line text-moss hover:bg-cream'}`}
            >
              ABC
            </button>
            <button onClick={() => setConfirmExit(true)} aria-label={xt.btn} className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-pine hover:bg-cream">
              <LogOut className="size-4" /> <span className="hidden sm:inline">{xt.btn}</span>
              <span className="sm:hidden">{xt.btnShort}</span>
            </button>
          </div>
        </div>
        {timed && phase !== 'break' && <div className={`h-0.5 transition-[width,background-color] duration-1000 ${left < 300 ? 'bg-red-500' : 'bg-jg-500'}`} style={{ width: `${Math.max(0, (left / perModule) * 100)}%` }} />}
      </header>

      {/* Main */}
      <main className={`flex-1 transition-[padding] ${calc ? 'lg:pl-[27rem]' : ''}`}>
        {body ?? (
          <div className={`mx-auto grid h-full ${hasPassage ? 'max-w-7xl lg:grid-cols-2' : 'max-w-3xl'}`}>
            {hasPassage && (
              <motion.section key={`p-${mod}-${idx}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="border-b border-line px-5 py-8 sm:px-10 lg:max-h-[calc(100svh-8.5rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
                {passageFigure && <Figure src={passageFigure} />}
                {q.passage && (isRW ? <Highlightable html={q.passage} storeKey={`${test.id}:${mod}:${idx}:p`} enabled={annotate} className="prose-q font-serif text-[17px] leading-[1.75] text-pine" /> : <Passage html={q.passage} />)}
              </motion.section>
            )}
            <motion.section key={`${mod}-${idx}`} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="px-5 py-8 sm:px-10 lg:max-h-[calc(100svh-8.5rem)] lg:overflow-y-auto">
              <div className="flex items-center justify-between rounded-lg bg-cream px-3 py-2">
                <span className="grid size-7 place-items-center rounded-md bg-pine text-[13px] font-semibold text-cream tabular-nums">{idx + 1}</span>
                <button onClick={() => patch({ flagged: !a.flagged })} className={`flex items-center gap-1.5 text-[13px] ${a.flagged ? 'font-semibold text-red-600' : 'text-moss hover:text-pine'}`}>
                  <Bookmark className={`size-4 ${a.flagged ? 'fill-red-500 text-red-500' : ''}`} /> Mark for review
                </button>
              </div>
              {isRW ? <Highlightable text={q.question} storeKey={`${test.id}:${mod}:${idx}:q`} enabled={annotate} className="mt-5 whitespace-pre-wrap text-[16.5px] font-medium leading-relaxed" /> : <QuestionBody q={q} className="mt-5" />}
              {isRW && annotate && idx === 0 && mod === 0 && <p className="mt-2 text-[11.5px] text-moss">Tip: select any words in the text to highlight, underline or add a note.</p>}

              {q.format === 'mc' ? (
                <div className="mt-6 space-y-2.5">
                  {q.options.map((opt, i) => {
                    const picked = a.value === String(i)
                    const struck = a.struck.includes(i)
                    const showRight = locked && q.correct === i
                    const showWrong = locked && picked && q.correct !== i
                    return (
                      <div key={i} className="flex items-center gap-2">
                        <button
                          disabled={locked}
                          onClick={() => patch({ value: String(i), struck: a.struck.filter((s) => s !== i) })}
                          className={`flex flex-1 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-[15px] transition ${
                            showRight ? 'border-emerald-500 bg-emerald-50 animate-pop' : showWrong ? 'border-red-400 bg-red-50 animate-shake' : picked ? 'border-pine bg-cream' : 'border-line hover:border-line-strong'
                          } ${struck ? 'opacity-45' : ''}`}
                        >
                          <span className={`grid size-7 shrink-0 place-items-center rounded-full border-2 text-[12px] font-bold ${picked ? 'border-pine bg-pine text-cream' : 'border-pine/40'}`}>{LETTERS[i]}</span>
                          <span className={`prose-q math-q ${struck ? 'line-through' : ''}`} dangerouslySetInnerHTML={{ __html: opt }} />
                          {showRight && <Check className="ml-auto size-5 text-emerald-600" />}
                          {showWrong && <X className="ml-auto size-5 text-red-500" />}
                        </button>
                        {eliminate && !locked && (
                          <button
                            onClick={() => patch({ struck: struck ? a.struck.filter((s) => s !== i) : [...a.struck, i], value: picked && !struck ? null : a.value })}
                            aria-label={`${struck ? 'Undo eliminate' : 'Eliminate'} ${LETTERS[i]}`}
                            className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong text-[11px] font-bold text-moss line-through hover:bg-cream"
                          >
                            {struck ? '↺' : LETTERS[i]}
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="mt-6">
                  <label className="text-[13px] text-moss" htmlFor="sa">
                    Your answer (number, fraction like 3/4, or decimal)
                  </label>
                  <input
                    id="sa"
                    disabled={locked}
                    inputMode="decimal"
                    value={a.value ?? ''}
                    onChange={(e) => patch({ value: e.target.value.replace(/[^0-9./-]/g, '').slice(0, 6) })}
                    className="mt-2 block w-48 rounded-xl border-2 border-line px-4 py-3 font-mono text-[20px] focus:border-pine focus:outline-none"
                  />
                  {locked && (
                    <p className={`mt-3 text-[14px] font-semibold ${isCorrect(q, a.value) ? 'text-emerald-600' : 'text-red-600'}`}>
                      {isCorrect(q, a.value) ? 'Correct' : `Correct answer: ${q.answer}`}
                    </p>
                  )}
                </div>
              )}

              {mode === 'practice' && (
                <div className="mt-6">
                  {!a.checked ? (
                    <>
                      <button disabled={a.value == null || a.value === ''} onClick={() => patch({ checked: true })} className="btn btn-green h-10 px-5 text-[14px] disabled:opacity-40">
                        Check answer
                      </button>
                      <HintButton q={q} value={a.value} />
                    </>
                  ) : (
                    <HumoExplain testId={test.id} qKey={`${mod}:${idx}`} q={q} math={section === 'MATH'} />
                  )}
                </div>
              )}
            </motion.section>
          </div>
        )}
      </main>

      {/* Footer nav */}
      {phase === 'question' && (
        <footer className="sticky bottom-0 z-20 border-t border-line bg-card">
          <div className="relative grid h-16 grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6">
            <span className="hidden truncate text-[13px] text-moss sm:block">{answeredCount} answered</span>
            <span className="sm:hidden" />
            <button onClick={() => setNavOpen((o) => !o)} className="flex items-center gap-1.5 rounded-lg bg-pine px-4 py-2 text-[13px] font-semibold text-cream">
              Question {idx + 1} of {questions.length} <ChevronDown className={`size-4 transition ${navOpen ? 'rotate-180' : ''}`} />
            </button>
            <div className="flex justify-end gap-2">
              <button disabled={idx === 0} onClick={() => go(idx - 1)} className="btn btn-ghost h-10 px-4 text-[13px] disabled:opacity-30">
                <ChevronLeft className="size-4" /> <span className="hidden sm:inline">Back</span>
              </button>
              {idx < questions.length - 1 ? (
                <button onClick={() => go(idx + 1)} className="btn btn-dark h-10 px-5 text-[13px]">
                  Next <ChevronRight className="size-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    commitTime()
                    setPhase('review')
                  }}
                  className="btn btn-dark h-10 px-5 text-[13px]"
                >
                  Review
                </button>
              )}
            </div>

            <AnimatePresence>
              {navOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="absolute bottom-[4.5rem] left-1/2 w-[min(92vw,30rem)] -translate-x-1/2 rounded-2xl border border-line bg-card p-5 shadow-2xl"
                >
                  <p className="text-center text-[14px] font-semibold">
                    Module {modNum} questions
                  </p>
                  <div className="mt-4 grid grid-cols-7 gap-2 sm:grid-cols-9">
                    {answers[mod].map((x, i) => (
                      <button
                        key={i}
                        onClick={() => go(i)}
                        className={`relative grid aspect-square place-items-center rounded-lg text-[13px] font-semibold tabular-nums ${i === idx ? 'ring-2 ring-jg-500 ring-offset-1' : ''} ${
                          mode === 'practice' && x.checked ? (isCorrect(questions[i], x.value) ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white') : x.value != null && x.value !== '' ? 'bg-pine text-cream' : 'border border-dashed border-moss/60'
                        }`}
                      >
                        {i + 1}
                        {x.flagged && <Bookmark className="absolute -right-1 -top-1.5 size-3.5 fill-red-500 text-red-500" />}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      commitTime()
                      setNavOpen(false)
                      setPhase('review')
                    }}
                    className="mt-4 w-full rounded-xl border border-line py-2 text-[13px] font-medium hover:bg-cream"
                  >
                    Go to review page
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </footer>
      )}

      {/* Desmos calculator — the same graphing calculator built into Bluebook */}
      {calc && (
        <div className="fixed bottom-20 left-3 top-20 z-30 flex w-[min(94vw,26rem)] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <span className="text-[13px] font-semibold">Desmos calculator</span>
            <button onClick={() => setCalc(false)} aria-label="Close calculator" className="rounded-md p-1 text-moss hover:bg-cream">
              <X className="size-4" />
            </button>
          </div>
          <iframe title="Desmos graphing calculator" src="https://www.desmos.com/calculator" className="flex-1" />
        </div>
      )}
      {refSheet && section === 'MATH' && <ReferenceSheet onClose={closeRefSheet} />}

      {/* Exit confirm */}
      <AnimatePresence>
        {confirmExit && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-pine/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div role="alertdialog" className="max-h-[90svh] w-full max-w-sm overflow-y-auto rounded-3xl bg-card p-6 text-center">
              <h3 className="font-serif text-[24px]">{xt.title}</h3>
              <p className="mt-2 text-[14px] text-moss">{xt.body}</p>
              <div className="mt-6 grid gap-2">
                <button onClick={saveAndExit} className="btn btn-green h-11 text-[14px]">
                  <Save className="size-4" /> {xt.save}
                </button>
                <button
                  onClick={() => {
                    commitTime()
                    setAnswers((final) => {
                      queueMicrotask(() => finish(final))
                      return final
                    })
                  }}
                  className="btn btn-dark h-11 text-[14px]"
                >
                  {xt.submit}
                </button>
                <button
                  onClick={() => {
                    finished.current = true
                    clearRun(test.id)
                    nav(pageAfterExit)
                  }}
                  className="btn h-11 text-[14px] text-red-600 hover:bg-red-50"
                >
                  {xt.quit}
                </button>
                <button onClick={() => setConfirmExit(false)} className="btn btn-ghost h-11 text-[14px]">
                  {xt.keep}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

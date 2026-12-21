import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Settings as SettingsIcon, Sigma, Calculator, Menu, X as XIcon, BarChart3, BookMarked, BookOpen, CalendarCheck, ClipboardList, FileText, Flame, GraduationCap, Home, LogOut, MessageCircle, NotebookPen, Target, Trophy, Download, Lock, Crown, MessageSquareWarning } from 'lucide-react'
import { BlitzIcon, DesmosIcon, GoldSwords } from './icons'
import { HumoFab } from './components/HumoFab'
import { motion } from 'framer-motion'
import { useAuth } from '../lib/auth'
import { loadIndex, startSync, streak, syncTestNames, useBindStore, useStore } from './store'
import { HumoLogo } from '../brand/HumoLogo'
import { openUpgrade, proOnly, useAccount, useAccountSync } from './account'
import { ProLock, ProTag } from './components/Upgrade'
import { UpgradeModal } from './components/UpgradeModal'
import { isFreeTest } from '../../shared/plans.js'

const HomePage = lazy(() => import('./pages/Home'))
const HumoChat = lazy(() => import('./pages/HumoChat'))
const Tests = lazy(() => import('./pages/Tests'))
const TakeTest = lazy(() => import('./pages/TakeTest'))
const Results = lazy(() => import('./pages/Results'))
const ResultsList = lazy(() => import('./pages/ResultsList'))
const QBankHome = lazy(() => import('./practice/QBank').then((m) => ({ default: m.QBankHome })))
const QBankSection = lazy(() => import('./practice/QBank').then((m) => ({ default: m.QBankSection })))
const Runner = lazy(() => import('./practice/Runner'))
const CoursePage = lazy(() => import('./learn/Learn').then((m) => ({ default: m.CoursePage })))
const LessonPage = lazy(() => import('./learn/Learn').then((m) => ({ default: m.LessonPage })))
const Vocabulary = lazy(() => import('./pages/Vocabulary'))
const Blitz = lazy(() => import('./pages/Blitz'))
const Duels = lazy(() => import('./pages/Duels'))
const Mistakes = lazy(() => import('./pages/Mistakes'))
const StudyPlan = lazy(() => import('./pages/StudyPlan'))
const ExamPapers = lazy(() => import('./pages/ExamPapers'))
const Analytics = lazy(() => import('./pages/Analytics'))
const ScoreCalculator = lazy(() => import('./pages/ScoreCalculator'))
const SettingsPage = lazy(() => import('./pages/Settings'))
const Onboarding = lazy(() => import('./Onboarding'))
const Feedback = lazy(() => import('./pages/Feedback'))
const Admin = lazy(() => import('./pages/Admin'))

/** What a Free student sees on each Pro page. */
const LOCKS: Record<string, [string, string]> = {
  tests: ['Practice tests', 'Full-length Digital SAT tests with real modules, timing and a score out of 1600, then Humo reviews every mistake with you.'],
  results: ['Test results', 'Score reports for every practice test, with each question explained by Humo.'],
  papers: ['Exam papers', 'Full papers in the real Digital SAT format.'],
  vocab: ['Vocabulary', 'The SAT word trainer: practice, word lists and your own words with spaced review.'],
  blitz: ['Blitz', 'Fast rounds against the clock and a weekly leaderboard.'],
  mistakes: ['Saved & mistakes', 'Your mistakes notebook, saved questions, notes and collections.'],
  plan: ['Your study plan', 'A week-by-week plan Humo builds for your test date and changes whenever you ask.'],
  learn: ['Lessons', 'Video lessons for every SAT topic with Mastery Checks, for Reading & Writing and Math & Desmos.'],
  analytics: ['Analytics', 'Accuracy by skill, score trends and exactly what to practice next.'],
  calculator: ['Score calculator', 'Turn raw scores into a Digital SAT score estimate.'],
}

/** Shows the page for Pro students and the paywall for Free ones. */
function ProGate({ children, full }: { children: React.ReactNode; full?: boolean }) {
  const a = useAccount()
  const { pathname } = useLocation()
  if (a.pro) return <>{children}</>
  if (!a.loaded) return <PageLoading />
  const [title, blurb] = LOCKS[pathname.replace(/^\/app\/?/, '').split('/')[0]] ?? ['This page', 'Unlock every Humo AI feature.']
  return full ? (
    <div className="px-4 py-8">
      <ProLock title={title} blurb={blurb} />
    </div>
  ) : (
    <ProLock title={title} blurb={blurb} />
  )
}

/** Free students can take the free practice tests; every other test shows the paywall. */
function TestGate({ children }: { children: React.ReactNode }) {
  const { id = '' } = useParams()
  // a full test ("<R&W id>+<Math id>") is free when its Reading & Writing half is
  if (isFreeTest(id.split('+')[0])) return <>{children}</>
  return <ProGate full>{children}</ProGate>
}

type Item = { to: string; label: string; icon: React.ComponentType<{ className?: string }>; end?: boolean; badge?: string }
const GROUPS: { label: string | null; items: Item[] }[] = [
  {
    label: null,
    items: [
      { to: '/app', label: 'Home', icon: Home, end: true },
      { to: '/app/humo', label: 'Ask Humo', icon: MessageCircle },
      { to: '/app/plan', label: 'Study plan', icon: CalendarCheck },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to: '/app/tests', label: 'Practice tests', icon: ClipboardList },
      { to: '/app/papers', label: 'Exam papers', icon: FileText },
      { to: '/app/practice', label: 'Question bank', icon: BookOpen },
      { to: '/app/desmos', label: 'Desmos Lab', icon: DesmosIcon, badge: 'New' },
      { to: '/app/vocab', label: 'Vocabulary', icon: BookMarked },
      { to: '/app/blitz', label: 'Blitz', icon: BlitzIcon, badge: 'New' },
      { to: '/app/duels', label: 'Duels', icon: GoldSwords, badge: 'New' },
    ],
  },
  {
    label: 'Learn',
    items: [
      { to: '/app/learn/rw', label: 'Reading & Writing', icon: GraduationCap },
      { to: '/app/learn/math', label: 'Math & Desmos', icon: Calculator },
    ],
  },
  {
    label: 'Progress',
    items: [
      { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/app/mistakes', label: 'Saved & mistakes', icon: NotebookPen },
      { to: '/app/results', label: 'My results', icon: Trophy },
      { to: '/app/calculator', label: 'Score calculator', icon: Target },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/app/feedback', label: 'Report a bug / Feedback', icon: MessageSquareWarning },
      { to: '/app/settings', label: 'Settings', icon: SettingsIcon },
    ],
  },
]
const MOBILE = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/tests', label: 'Tests', icon: ClipboardList },
  { to: '/app/practice', label: 'Practice', icon: BookOpen },
  { to: '/app/vocab', label: 'Vocab', icon: BookMarked },
]

/** "Install app" button: shown only when the browser offers to install Humo AI (Android Chrome, desktop Chrome/Edge). */
function InstallButton() {
  const [evt, setEvt] = useState<any>(null)
  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault()
      setEvt(e)
    }
    const done = () => setEvt(null)
    window.addEventListener('beforeinstallprompt', on)
    window.addEventListener('appinstalled', done)
    return () => {
      window.removeEventListener('beforeinstallprompt', on)
      window.removeEventListener('appinstalled', done)
    }
  }, [])
  if (!evt) return null
  return (
    <button
      onClick={async () => {
        evt.prompt()
        await evt.userChoice.catch(() => null)
        setEvt(null)
      }}
      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-pine px-3.5 text-[13px] font-semibold text-cream"
    >
      <Download className="size-4" /> Install app
    </button>
  )
}

export function Avatar({ size = 'size-8' }: { size?: string }) {
  const { user } = useAuth()
  if (user?.picture) return <img src={user.picture} alt="" referrerPolicy="no-referrer" className={`${size} rounded-full`} />
  return <span className={`${size} grid place-items-center rounded-full bg-navy text-[13px] font-semibold text-white`}>{user?.name?.[0]?.toUpperCase() ?? 'J'}</span>
}

function PageLoading() {
  return (
    <div className="grid h-64 place-items-center">
      <span className="size-6 animate-spin rounded-full border-2 border-jg-500 border-t-transparent" />
    </div>
  )
}

export default function AppShell() {
  const { user, token, signOut } = useAuth()
  useBindStore(user)
  useAccountSync(token, user?.email)
  const acc = useAccount()
  const s = useStore()
  const nav = useNavigate()
  const { pathname } = useLocation()
  // browser tab title follows the page: "Question bank · Humo AI"
  useEffect(() => {
    const all = GROUPS.flatMap((g) => g.items)
    const hit = [...all].sort((a, b) => b.to.length - a.to.length).find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))
    const extra = pathname.startsWith('/app/practice/run') ? 'Practice' : /\/app\/tests\/[^/]+\/take/.test(pathname) ? 'Test in progress' : null
    document.title = `${extra ?? hit?.label ?? 'Humo AI'} · Humo AI`
    return () => {
      document.title = 'Humo AI — Digital SAT prep with your AI tutor'
    }
  }, [pathname])
  const days = streak(s.activeDays)
  const [more, setMore] = useState(false)

  // progress follows the student across devices and survives a cleared browser
  const [synced, setSynced] = useState(false)
  useEffect(() => {
    let alive = true
    const t = setTimeout(() => alive && setSynced(true), 3000)
    startSync(token).finally(() => {
      if (!alive) return
      setSynced(true)
      loadIndex().then(syncTestNames).catch(() => {})
    })
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [token, user?.email])

  // Appearance: system / light / dark (Settings). The landing page never gets the class.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => document.documentElement.classList.toggle('dark-app', s.settings.theme === 'dark' || (s.settings.theme === 'system' && mq.matches))
    apply()
    mq.addEventListener('change', apply)
    return () => {
      mq.removeEventListener('change', apply)
      document.documentElement.classList.remove('dark-app')
    }
  }, [s.settings.theme])

  // study reminder while the app is open (phone alerts come from the Google Calendar export)
  useEffect(() => {
    if (!s.settings.reminders || !('Notification' in window) || Notification.permission !== 'granted') return
    const day = (new Date().getDay() + 6) % 7
    if (!(s.profile.studyDays ?? [0, 1, 2, 3, 4, 5]).includes(day)) return
    const [h, m] = (s.profile.studyTime ?? '18:00').split(':').map(Number)
    const at = new Date()
    at.setHours(h, m, 0, 0)
    const ms = at.getTime() - Date.now()
    if (ms < 0) return
    const t = setTimeout(() => new Notification('Time to study with Humo', { body: `Today's plan: ${(s.plan?.days[day] ?? []).map((x) => x.title).slice(0, 3).join(' · ') || 'Daily 20 words'}`, icon: '/humo-mark.png' }), ms)
    return () => clearTimeout(t)
  }, [s.settings.reminders, s.profile.studyDays, s.profile.studyTime, s.plan])

  // "/app/upgrade" (old links, and the return from the card page) opens the Go Pro window
  useEffect(() => {
    if (pathname !== '/app/upgrade') return
    const q = new URLSearchParams(location.search)
    openUpgrade({ sessionId: q.get('session_id') ?? undefined, cancelled: !!q.get('cancelled') })
    nav('/app', { replace: true })
  }, [pathname, nav])

  // the plan decides which app opens: the admin gets only the admin dashboard
  if (!acc.loaded) return <PageLoading />
  if (acc.admin)
    return (
      <Suspense fallback={<PageLoading />}>
        <Admin />
      </Suspense>
    )

  // The test runner is full-screen, like the real exam app.
  if (/\/app\/tests\/[^/]+\/take/.test(pathname) || pathname.startsWith('/app/practice/run'))
    return (
      <div className="paper min-h-svh bg-card text-pine">
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="tests/:id/take" element={<TestGate><TakeTest /></TestGate>} />
            <Route path="practice/run" element={<Runner />} />
          </Routes>
        </Suspense>
        <UpgradeModal />
      </div>
    )

  // a returning student on a new device: wait for their saved progress before deciding to onboard
  if (!s.onboarded && !synced) return <PageLoading />

  if (!s.onboarded)
    return (
      <Suspense fallback={<PageLoading />}>
        <div className="theme-light">
          <Onboarding />
        </div>
      </Suspense>
    )

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `relative flex items-center gap-3 rounded-[12px] px-3 py-2 text-[14.5px] transition-colors ${isActive ? 'bg-white/16 font-semibold text-white' : 'font-medium text-white/72 hover:bg-white/8 hover:text-white'}`

  return (
    <div className="paper min-h-svh bg-cream text-pine md:bg-[#0b1d36] md:py-2 md:pl-64 md:pr-2">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-[#0b1d36] p-3 text-white md:flex">
        <Link to="/" className="flex items-center gap-2.5 px-2 py-2">
          <HumoLogo className="h-8" />
          <span className="border-l border-white/25 pl-2.5 text-[11.5px] font-medium leading-tight text-white/72">
            Digital
            <br />
            SAT
          </span>
        </Link>
        <nav className="mt-4 flex-1 space-y-4 overflow-y-auto pb-6 pr-1 [mask-image:linear-gradient(to_bottom,black_calc(100%-1.5rem),transparent)]">
          {GROUPS.map((g, i) => (
            <div key={i}>
              {g.label && <p className="mb-1 px-3 text-[12.5px] font-semibold text-white/60">{g.label}</p>}
              <div className="space-y-0.5">
                {g.items.map(({ to, label, icon: Icon, end, badge }) => (
                  <NavLink key={to} to={to} end={end} className={navLink}>
                    {({ isActive }) => (
                      <>
                        <Icon className={`size-[19px] shrink-0 ${isActive ? 'duo text-[#ff8aa6]' : 'duo'}`} />
                        <span>{label}</span>
                        {to === '/app/humo' && <img src="/brand/humo-mark.svg" alt="" className="ml-auto size-5 rounded-md" />}
                        {!acc.pro && proOnly(to) && <Lock className="ml-auto size-3.5 text-white/50" />}
                        {badge && <span className="ml-auto rounded-[7px] bg-[#c8103f] px-1.5 py-0.5 text-[11px] font-semibold text-white">{badge}</span>}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        {acc.loaded && !acc.pro && (
          <button onClick={() => openUpgrade()} className="mt-3 block w-full rounded-[14px] bg-[#f6c677] p-3.5 text-left transition-colors hover:bg-[#fbd593]">
            <span className="flex items-center gap-2 text-[14px] font-semibold text-[#0b1d36]">
              <Crown className="duo size-4" /> Upgrade to Pro
            </span>
            <span className="mt-1 block text-[12px] leading-snug text-[#4a3412]">Unlimited Humo, every test and lesson. 149 000 so'm a month.</span>
          </button>
        )}
        <div className="mt-3 flex items-center gap-3 px-1 pt-1">
          <Avatar />
          <Link to="/app/settings" className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-[13px] font-medium">
              <span className="truncate">{user?.name}</span>
              {acc.pro && <ProTag className="shrink-0" />}
            </p>
            <p className="truncate text-[11.5px] text-white/65">{user?.email}</p>
          </Link>
          <Link to="/app/settings" aria-label="Settings" className="rounded-lg p-1.5 text-white/72 hover:bg-white/10 hover:text-white">
            <SettingsIcon className="size-4" />
          </Link>
          <button
            aria-label="Log out"
            onClick={() => {
              signOut()
              nav('/')
            }}
            className="rounded-lg p-1.5 text-white/72 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </aside>

      {/* The page itself is a light panel on the navy frame */}
      <div className="min-h-svh bg-cream pb-20 md:min-h-[calc(100svh-1rem)] md:overflow-clip md:rounded-[20px] md:pb-0">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-cream">
        <div className="page-shell flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 md:hidden">
            <HumoLogo className="h-7" />
          </Link>
          <span className="hidden md:block" />
          <div className="flex items-center gap-3">
            <InstallButton />
            {acc.loaded && !acc.pro && (
              <button onClick={() => openUpgrade()} className="btn btn-ghost h-10 px-3.5 text-[13.5px]">
                <Crown className="duo size-4 text-jg-600" /> Go Pro
              </button>
            )}
            <span title="Daily streak" className={`inline-flex h-10 items-center gap-1.5 rounded-[13px] bg-soft px-3 text-[14px] font-semibold tabular-nums ${days ? 'text-pine' : 'text-moss'}`}>
              <Flame className={`size-[18px] ${days ? 'fill-jg-500 text-jg-600' : ''}`} /> {days}
            </span>
            <Link to="/app/settings" aria-label="Settings" className="md:hidden">
              <Avatar />
            </Link>
          </div>
        </div>
      </header>

      <main className="page-shell pb-24 pt-3 sm:pt-4">
        <Suspense fallback={<PageLoading />}>
          <motion.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="humo" element={<HumoChat key="humo" />} />
            <Route path="tests" element={<Tests />} />
            <Route path="results" element={<ResultsList />} />
            <Route path="results/:attemptId" element={<Results />} />
            <Route path="practice" element={<QBankHome />} />
            <Route path="practice/:section" element={<QBankSection />} />
            <Route path="vocab" element={<Vocabulary />} />
            <Route path="blitz" element={<Blitz />} />
            <Route path="duels" element={<Duels />} />
            <Route path="mistakes" element={<Mistakes />} />
            <Route path="plan" element={<StudyPlan />} />
            <Route path="drills" element={<Navigate to="/app/practice" replace />} />
            <Route path="papers" element={<ExamPapers />} />
            <Route path="lessons" element={<Navigate to="/app/learn/rw" replace />} />
            <Route path="learn/:course" element={<CoursePage />} />
            <Route path="learn/:course/:lesson" element={<ProGate><LessonPage /></ProGate>} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="calculator" element={<ScoreCalculator />} />
            <Route path="desmos" element={<HumoChat key="desmos" space="desmos" />} />
            <Route path="feedback" element={<Feedback />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
          </motion.div>
        </Suspense>
      </main>
      </div>

      {!pathname.startsWith('/app/results/') && pathname !== '/app/humo' && pathname !== '/app/desmos' && <HumoFab />}
      <UpgradeModal />

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {MOBILE.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setMore(false)} className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] ${isActive && !more ? 'font-semibold text-jg-600' : 'text-moss'}`}>
            <span className="relative">
              <Icon className="duo size-[22px]" />
              {!acc.pro && acc.loaded && proOnly(to) && <Lock className="absolute -right-2 -top-1 size-3 text-moss/70" />}
            </span>
            {label}
          </NavLink>
        ))}
        <button onClick={() => setMore((m) => !m)} aria-expanded={more} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${more ? 'font-semibold text-jg-600' : 'text-moss'}`}>
          {more ? <XIcon className="size-5" /> : <Menu className="size-5" />}
          More
        </button>
      </nav>
      {more && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setMore(false)}>
          <div onClick={(e) => e.stopPropagation()} className="absolute inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] max-h-[70svh] overflow-y-auto rounded-t-2xl border-t border-line bg-card p-5 text-pine">
            {GROUPS.map((g, i) => (
              <div key={i} className="mb-4">
                {g.label && <p className="eyebrow mb-1.5 px-1">{g.label}</p>}
                <div className="grid grid-cols-2 gap-1.5">
                  {g.items.map(({ to, label, icon: Icon, end, badge }) => (
                    <NavLink key={to} to={to} end={end} onClick={() => setMore(false)} className={({ isActive }) => `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13.5px] ${isActive ? 'bg-soft font-semibold' : 'text-moss'}`}>
                      {({ isActive }) => (
                        <>
                          <Icon className={`duo size-[18px] shrink-0 ${isActive ? 'text-jg-600' : ''}`} /> <span className="min-w-0 flex-1 truncate">{label}</span>
                          {badge && <span className="text-[11px] font-semibold text-jg-600">{badge}</span>}
                          {!acc.pro && proOnly(to) && <Lock className="size-3 shrink-0 text-moss/60" />}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
            <button
              onClick={() => {
                signOut()
                nav('/')
              }}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg border border-line py-2.5 text-[13px] text-moss"
            >
              <LogOut className="size-4" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

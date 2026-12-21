import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { HumoLogo } from '../brand/HumoLogo'
import { useAuth } from '../lib/auth'
import { DemoQuestion } from './DemoQuestion'
import { Closing, Faq, Footer } from './Closing'
import { LangSwitch } from './LangSwitch'
import { Plans } from './Plans'
import { Results } from './results/Results'
import { RESULTS } from './results/data'
import { Tutor, Workflow } from './Workflow'
import { useLang } from './i18n'

const T = {
  en: {
    how: 'How it works',
    results: 'Results',
    pricing: 'Pricing',
    schools: 'For schools',
    faq: 'Questions',
    open: 'Open app',
    login: 'Log in',
    start: 'Start free',
    menu: 'Menu',
    skip: 'Skip to content',
    h1: 'Find the exact step that costs you SAT points.',
    lead: 'Digital SAT practice with Humo, an AI tutor that shows where your thinking went wrong and explains it in Uzbek, Russian or English.',
    free: 'Free to start. No card needed.',
  },
  ru: {
    how: 'Как это работает',
    results: 'Результаты',
    pricing: 'Цены',
    schools: 'Для школ',
    faq: 'Вопросы',
    open: 'Открыть',
    login: 'Войти',
    start: 'Начать бесплатно',
    menu: 'Меню',
    skip: 'К содержанию',
    h1: 'Найдите шаг, на котором вы теряете баллы SAT.',
    lead: 'Практика Digital SAT с Humo: ИИ-репетитор показывает, где вы ошиблись, и объясняет это на русском, узбекском или английском.',
    free: 'Начать можно бесплатно. Карта не нужна.',
  },
  uz: {
    how: 'Qanday ishlaydi',
    results: 'Natijalar',
    pricing: 'Narxlar',
    schools: 'Maktablar uchun',
    faq: 'Savollar',
    open: 'Ochish',
    login: 'Kirish',
    start: 'Bepul boshlash',
    menu: 'Menyu',
    skip: 'Asosiy qismga o‘tish',
    h1: 'SAT’da ball yo‘qotayotgan qadamingizni toping.',
    lead: 'Humo bilan Digital SAT mashqlari: AI ustoz qayerda xato qilganingizni ko‘rsatadi va uni o‘zbek, rus yoki ingliz tilida tushuntiradi.',
    free: 'Boshlash bepul. Karta kerak emas.',
  },
}

export function Logo() {
  return <HumoLogo className="h-8" />
}

function Nav() {
  const { user } = useAuth()
  const t = T[useLang()]
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButton.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  const links = [
    ['#how', t.how],
    ...(RESULTS.length ? [['#results', t.results]] : []),
    ['#pricing', t.pricing],
    ['#schools', t.schools],
    ['#faq', t.faq],
  ]
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:bg-card focus:px-3 focus:py-2">
        {t.skip}
      </a>
      <div className="page-shell flex h-16 items-center justify-between gap-3">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-[14.5px] lg:flex">
          {links.map(([href, label]) => (
            <a key={href} href={href} className="py-2 text-moss hover:text-pine">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch />
          {user ? (
            <Link to="/app" className="btn btn-dark h-10 px-4 text-[14px]">
              {t.open}
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn hidden h-10 px-3 text-[14px] sm:inline-flex">
                {t.login}
              </Link>
              <Link to="/signup" className="btn btn-dark hidden h-10 px-4 text-[14px] sm:inline-flex">
                {t.start}
              </Link>
            </>
          )}
          <button ref={menuButton} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" aria-label={t.menu} className="grid size-11 place-items-center rounded-[10px] lg:hidden">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="site-menu" aria-label={t.menu} className="absolute inset-x-0 top-full border-b border-line bg-cream lg:hidden">
          <div className="page-shell pb-5 pt-1">
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b border-line text-[16px]">
                {label}
              </a>
            ))}
            {!user && (
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:hidden">
                <Link to="/login" className="btn btn-ghost h-12 text-[15px]">
                  {t.login}
                </Link>
                <Link to="/signup" className="btn btn-primary h-12 text-[15px]">
                  {t.start}
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}

function Hero() {
  const { user } = useAuth()
  const t = T[useLang()]
  return (
    <section className="page-shell grid gap-9 pb-14 pt-9 sm:pb-20 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-16 lg:pt-20">
      <div className="lg:pt-6">
        <h1 className="font-serif text-[clamp(2.4rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.03em] text-balance">{t.h1}</h1>
        <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-moss sm:text-[18px]">{t.lead}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link to={user ? '/app' : '/signup'} className="btn btn-primary h-13 px-7 text-[16px]">
            {user ? t.open : t.start}
          </Link>
          {!user && <p className="text-[14px] text-moss">{t.free}</p>}
        </div>
      </div>
      <DemoQuestion />
    </section>
  )
}

export default function Landing() {
  const l = useLang()
  useEffect(() => {
    document.documentElement.lang = l
  }, [l])
  return (
    <div className="paper min-h-svh bg-cream text-pine">
      <Nav />
      <main id="main">
        <Hero />
        <Results />
        <Workflow />
        <Tutor />
        <Plans />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}

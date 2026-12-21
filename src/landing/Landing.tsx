import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { HumoLogo } from '../brand/HumoLogo'
import { useAuth } from '../lib/auth'
import { NightCity } from '../auth/NightScene'
import { Mascot } from '../brand/Mascot'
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

/** The menu link of the section now on screen, such as "#results". */
function useCurrentSection() {
  const [id, setId] = useState('')
  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setId(`#${e.target.id}`)), { rootMargin: '-35% 0px -60% 0px' })
    document.querySelectorAll('#main > section, #schools').forEach((el) => seen.observe(el))
    return () => seen.disconnect()
  }, [])
  return id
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
  const here = useCurrentSection()
  const links = [
    ['#how', t.how],
    ...(RESULTS.length ? [['#results', t.results]] : []),
    ['#pricing', t.pricing],
    ['#schools', t.schools],
    ['#faq', t.faq],
  ]
  return (
    <header className="sticky top-3 z-40 mx-auto w-[calc(100%-1.5rem)] max-w-[78rem] rounded-[20px] bg-card shadow-[0_10px_34px_-10px_rgb(3_10_24/0.45)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-10 focus:bg-card focus:px-3 focus:py-2">
        {t.skip}
      </a>
      <div className="flex h-16 items-center justify-between gap-3 pl-4 pr-3">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 text-[14.5px] font-medium lg:flex">
          {links.map(([href, label]) => (
            <a key={href} href={href} aria-current={here === href ? 'true' : undefined} className={`rounded-[11px] px-3.5 py-2 transition-colors ${here === href ? 'bg-jg-50 text-jg-600' : 'text-moss hover:bg-soft hover:text-pine'}`}>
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
              <Link to="/login" className="btn hidden h-10 px-3.5 text-[14px] hover:bg-soft sm:inline-flex">
                {t.login}
              </Link>
              <Link to="/signup" className="btn btn-primary hidden h-10 px-4 text-[14px] sm:inline-flex">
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
        <nav id="site-menu" aria-label={t.menu} className="absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-[20px] bg-card shadow-[0_20px_44px_-12px_rgb(3_10_24/0.5)] lg:hidden">
          <div className="p-3 pb-4">
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-12 items-center justify-between rounded-[12px] px-3.5 text-[16px] font-medium hover:bg-soft">
                {label}
                <ArrowRight className="size-4 text-moss" />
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
    <section className="night-sky night-hero relative -mt-[4.75rem] pt-[4.75rem] text-white">
      <NightCity className="absolute inset-0" />
      <div className="page-shell relative grid gap-9 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] lg:gap-16 lg:pt-20">
      <div>
        <h1 className="font-display text-[clamp(2.5rem,5.2vw,4.3rem)] font-bold leading-[1.03] tracking-[-0.04em] text-balance">{t.h1}</h1>
        <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-white/85 sm:text-[18px]">{t.lead}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link to={user ? '/app' : '/signup'} className="btn btn-primary h-14 px-7 text-[17px]">
            {user ? t.open : t.start}
            <ArrowRight className="size-5" strokeWidth={2.4} />
          </Link>
          {!user && <p className="text-[14px] text-white/80">{t.free}</p>}
        </div>
      </div>
      {/* Humo sits on the edge of the question card */}
      <div className="relative mt-14 self-start text-pine lg:mt-10">
        <Mascot pose="thinking" className="absolute -top-[5.6rem] right-5 size-28 sm:right-8" />
        <DemoQuestion />
      </div>
      </div>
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

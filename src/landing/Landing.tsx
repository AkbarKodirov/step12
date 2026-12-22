import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, BookOpen, Check, ChevronRight, Globe2, Pause, Play, Sparkles, Target, Timer } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { MobileMenu } from './MobileMenu'
import { useAuth } from '../lib/auth'
import { TryHumo } from './TryHumo'
import { Features } from './Features'
import { Faq } from './Sections'
import { Pricing } from './Pricing'
import { Results } from './results/Results'
import { LANGS, setLang, useLang, type Lang } from './i18n'

const copy = {
  en: { nav: ['How it works', 'Practice', 'Student stories', 'Pricing'], login: 'Log in', start: 'Start free', open: 'Open app', eyebrow: 'A LITTLE PRACTICE. A BIG NEXT CHAPTER.', title: ['Your next chapter', 'starts with', 'one question.'], lead: 'More than a right answer. Understand your mistakes, find your rhythm, and get ready for the Digital SAT—with Humo by your side.', try: 'Try a question', free: 'Free to start. No card needed.', meet: 'Meet Humo', tutor: 'Your AI study companion', hint: 'Let’s figure it out together.', scene: 'A glimpse of studying with Humo', loop: 'LESS GUESSWORK. MORE “I GET IT.”', loopTitle: 'A better way to get better.', loopLead: 'Not another endless to-do list. A clear next step, every time you sit down to study.', steps: ['Find your starting point', 'Make the tricky part click', 'Come back a little stronger'], bodies: ['Take a timed practice test. See where you are and what needs your attention.', 'Practise by topic. Ask Humo to explain the step you missed—in your language.', 'Review your mistakes and follow your progress. Small sessions, with a purpose.'], end: 'Big ambitions.', end2: 'One small first step.', endLead: 'You don’t have to have it all figured out. Just start with a question.', langs: 'English · O‘zbekcha · Русский' },
  ru: { nav: ['Как это работает', 'Практика', 'Истории учеников', 'Цены'], login: 'Войти', start: 'Начать бесплатно', open: 'Открыть', eyebrow: 'НЕМНОГО ПРАКТИКИ. НОВАЯ ГЛАВА.', title: ['Ваша новая глава', 'начинается', 'с одного вопроса.'], lead: 'Больше, чем правильный ответ. Поймите свои ошибки и подготовьтесь к Digital SAT вместе с Humo.', try: 'Попробовать вопрос', free: 'Начать бесплатно. Без карты.', meet: 'Знакомьтесь: Humo', tutor: 'Ваш ИИ-помощник в учёбе', hint: 'Давайте разберёмся вместе.', scene: 'Пример занятий с Humo', loop: 'МЕНЬШЕ ДОГАДОК. БОЛЬШЕ ПОНИМАНИЯ.', loopTitle: 'Становиться лучше — проще.', loopLead: 'Не бесконечный список задач, а понятный следующий шаг.', steps: ['Найдите отправную точку', 'Разберитесь в сложном', 'Вернитесь сильнее'], bodies: ['Пройдите тест на время и узнайте, над чем работать.', 'Практикуйтесь по темам. Попросите Humo объяснить ошибку на вашем языке.', 'Повторяйте ошибки и следите за прогрессом.'], end: 'Большие цели.', end2: 'Один первый шаг.', endLead: 'Не нужно знать всё заранее. Начните с вопроса.', langs: 'English · O‘zbekcha · Русский' },
  uz: { nav: ['Qanday ishlaydi', 'Mashq', 'O‘quvchilar hikoyalari', 'Narxlar'], login: 'Kirish', start: 'Bepul boshlash', open: 'Ochish', eyebrow: 'OZGINA MASHQ. KATTA YANGI SAHIFA.', title: ['Yangi sahifangiz', 'bitta savoldan', 'boshlanadi.'], lead: 'Faqat to‘g‘ri javob emas. Xatolaringizni tushuning va Humo bilan Digital SAT imtihoniga tayyorlaning.', try: 'Savolni sinab ko‘rish', free: 'Bepul boshlash. Karta kerak emas.', meet: 'Humo bilan tanishing', tutor: 'AI o‘quv hamrohingiz', hint: 'Keling, birga tushunib olamiz.', scene: 'Humo bilan mashq namunasi', loop: 'KAMROQ TAXMIN. KO‘PROQ TUSHUNISH.', loopTitle: 'Yaxshilanishning yaxshiroq yo‘li.', loopLead: 'Cheksiz vazifalar emas. Har safar aniq keyingi qadam.', steps: ['Boshlang‘ich nuqtani toping', 'Qiyin joyini tushunib oling', 'Yanada kuchliroq qayting'], bodies: ['Vaqtli test ishlang va qaysi mavzular ustida ishlashni biling.', 'Mavzular bo‘yicha mashq qiling. Humodan xatoni o‘z tilingizda tushuntirishni so‘rang.', 'Xatolarni takrorlang va natijalaringizni kuzating.'], end: 'Katta maqsadlar.', end2: 'Bitta kichik qadam.', endLead: 'Hammasini oldindan bilish shart emas. Bitta savoldan boshlang.', langs: 'English · O‘zbekcha · Русский' },
} satisfies Record<Lang, unknown>
const hrefs = ['#how-it-works', '#try', '#results', '#pricing']

export function Logo() {
  return <span className="home-logo"><img src="/brand/humo-mark.svg" width="36" height="36" alt="" /><span>humo<span className="home-logo-dot">.</span></span><span className="home-logo-label">SAT PREP</span></span>
}

function Languages() {
  const l = useLang()
  return <div className="home-languages" role="group" aria-label="Language"><Globe2 size={14} aria-hidden="true" />{LANGS.map(({ id, label }) => <button key={id} aria-pressed={l === id} onClick={() => setLang(id)}>{label}</button>)}</div>
}

function Nav() {
  const l = useLang()
  const t = copy[l]
  const { user } = useAuth()
  return <header className="home-header"><div className="home-nav">
    <Link to="/" aria-label="Humo Prep home"><Logo /></Link>
    <nav className="home-desktop-links" aria-label="Main navigation">{t.nav.map((label, i) => <a href={hrefs[i]} key={label}>{label}</a>)}</nav>
    <div className="home-nav-actions"><div className="home-desktop-language"><Languages /></div><Link className="home-login" to={user ? '/app' : '/login'}>{user ? t.open : t.login}</Link><Link to={user ? '/app' : '/signup'} className="home-button home-button-small">{user ? t.open : t.start}<ArrowRight size={15} /></Link>
    <MobileMenu>{(close) => <><nav aria-label="Mobile navigation">{t.nav.map((label, i) => <a href={hrefs[i]} key={label} onClick={close}>{label}<ChevronRight size={18} /></a>)}<Link to={user ? '/app' : '/login'}>{user ? t.open : t.login}<ArrowRight size={18} /></Link></nav><Languages /></>}</MobileMenu>
    </div></div></header>
}

function StudyScene() {
  const l = useLang()
  const t = copy[l]
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const active = !reduced && !paused
  return <div className={`home-scene ${active ? 'is-moving' : ''}`} ref={stage} role="group" aria-label={t.scene}
    onPointerMove={(e) => { if (!active || e.pointerType !== 'mouse' || !stage.current) return; const r = e.currentTarget.getBoundingClientRect(); stage.current.style.setProperty('--tilt-x', `${(e.clientY - r.top - r.height / 2) / 65}deg`); stage.current.style.setProperty('--tilt-y', `${(e.clientX - r.left - r.width / 2) / 55}deg`) }}
    onPointerLeave={() => { stage.current?.style.setProperty('--tilt-x', '0deg'); stage.current?.style.setProperty('--tilt-y', '0deg') }}>
    <div className="home-scene-world" aria-hidden="true"><div className="home-orbit home-orbit-one" /><div className="home-orbit home-orbit-two" /><span className="home-star home-star-one">✦</span><span className="home-star home-star-two">✧</span><span className="home-star home-star-three">+</span>
    <div className="home-scene-platform" /><img className="home-mascot" src="/brand/mascot/hello.png" width="512" height="512" fetchPriority="high" alt="" />
    <div className="home-floating home-floating-question"><span className="home-mini-label"><BookOpen size={13} />DIGITAL SAT · MATH</span><p>3(x − 2) = 2x + 5</p><div className="home-mini-options"><span>A &nbsp; −1</span><span>B &nbsp; 7</span><span className="selected"><Check size={12} /> C &nbsp; 11</span></div><span className="home-sample">Sample practice question</span></div>
    <div className="home-floating home-floating-hint"><span className="home-hint-icon"><Sparkles size={18} /></span><div><strong>{t.hint}</strong><span>3x − 6 = 2x + 5 → x = 11</span></div></div>
    <div className="home-floating home-floating-focus"><Timer size={19} /><div><strong>One focused session</strong><span>One step closer.</span></div></div>
    </div><div className="home-scene-caption"><span><span className="home-status-dot" />{t.meet} <span className="home-caption-separator">/</span> {t.tutor}</span><button onClick={() => setPaused(!paused)} aria-label={paused ? 'Play animation' : 'Pause animation'} aria-pressed={paused} disabled={!!reduced}>{active ? <Pause size={14} /> : <Play size={14} />}</button></div>
  </div>
}

export default function Landing() {
  const l = useLang()
  const t = copy[l]
  useEffect(() => { document.documentElement.lang = l }, [l])
  return <div className="modern-home"><a className="home-skip" href="#main">Skip to content</a><Nav /><main id="main">
    <section className="home-hero home-shell"><div className="home-hero-copy"><p className="home-eyebrow"><span />{t.eyebrow}</p><h1>{t.title[0]}<br />{t.title[1]}<br /><em>{t.title[2]}</em></h1><p className="home-lead">{t.lead}</p><div className="home-hero-actions"><Link to="/signup" className="home-button">{t.start}<ArrowRight size={18} /></Link><a className="home-text-link" href="#try">{t.try}<ArrowDown size={16} /></a></div><p className="home-free"><Check size={13} />{t.free}</p></div><StudyScene /></section>
    <div className="home-capabilities home-shell"><span>DIGITAL SAT, MADE PERSONAL</span><div><BookOpen size={17} />Topic-by-topic practice</div><div><Timer size={17} />Timed mock tests</div><div><Sparkles size={17} />AI explanations</div><div><Globe2 size={17} />{t.langs}</div></div>
    <section id="how-it-works" className="home-workflow home-shell"><div className="home-section-top"><div><p className="home-eyebrow">{t.loop}</p><h2>{t.loopTitle}</h2></div><p>{t.loopLead}</p></div><div className="home-steps">{t.steps.map((title, i) => { const Icon = [Target, Sparkles, BookOpen][i]; return <article key={title}><div className="home-step-head"><span>0{i + 1}</span>{Icon && <Icon size={24} />}</div><h3>{title}</h3><p>{t.bodies[i]}</p><a href={i === 1 ? '#try' : '#features'} aria-label={title}><ArrowRight size={20} /></a></article> })}</div></section>
    <div className="home-existing-section"><TryHumo /><Features /></div>
    <div className="home-results-section"><Results /></div>
    <div className="home-existing-section"><Pricing /><Faq /></div>
    <section className="home-final home-shell"><div><p className="home-eyebrow">YOUR NEXT CHAPTER</p><h2>{t.end}<br /><em>{t.end2}</em></h2><p>{t.endLead}</p><Link className="home-button" to="/signup">{t.start}<ArrowRight size={18} /></Link></div><img src="/brand/mascot/reading.png" alt="Humo reading a book" loading="lazy" width="512" height="512" /></section>
    </main><footer className="home-footer home-shell"><Link to="/" aria-label="Humo Prep home"><Logo /></Link><p>Independent SAT preparation. Not affiliated with the College Board.</p><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><a href="#main">Back to top ↑</a></div></footer></div>
}

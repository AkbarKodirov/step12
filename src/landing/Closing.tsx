import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { HumoLogo } from '../brand/HumoLogo'
import { useAuth } from '../lib/auth'
import { LangSwitch } from './LangSwitch'
import { RESULTS } from './results/data'
import { useLang, type Lang } from './i18n'

const HumoScene = lazy(() => import('../three/HumoScene'))

const FAQ: Record<Lang, { title: string; items: [string, string][] }> = {
  en: {
    title: 'Before you start',
    items: [
      ['Is Humo Prep the official SAT?', 'No. Humo Prep is independent and is not connected to the College Board. Take the official Bluebook practice tests as well before test day.'],
      ['Is the score after a practice test official?', 'No. It is an estimate based on the answers you gave in that test. Only the College Board can give an official SAT score.'],
      ['Can Humo explain in Uzbek or Russian?', 'Yes. Choose the language in your settings or simply write to Humo in it. SAT terms stay in English so they match the real test.'],
      ['Can Humo make mistakes?', 'Yes. Humo is an AI tutor and can be wrong. Check important answers with the written explanation or your teacher.'],
      ['Does Pro renew automatically?', 'No. One payment gives you 30 days. Nothing is charged again unless you pay again.'],
      ['Do I need to install anything?', 'No. Humo Prep works in the browser on a phone, tablet or computer, and your progress is saved to your account.'],
    ],
  },
  ru: {
    title: 'Перед началом',
    items: [
      ['Humo Prep это официальный SAT?', 'Нет. Humo Prep независим и не связан с College Board. Перед экзаменом пройдите и официальные пробные тесты в Bluebook.'],
      ['Балл после пробного теста официальный?', 'Нет. Это оценка по вашим ответам в этом тесте. Официальный балл SAT выдаёт только College Board.'],
      ['Может ли Humo объяснять на узбекском или русском?', 'Да. Выберите язык в настройках или просто напишите Humo на нём. Термины SAT остаются на английском, как на настоящем тесте.'],
      ['Может ли Humo ошибаться?', 'Да. Humo это ИИ-репетитор, и он может ошибиться. Важные ответы сверяйте с письменным объяснением или с учителем.'],
      ['Pro продлевается автоматически?', 'Нет. Один платёж даёт 30 дней. Повторно ничего не списывается, пока вы сами не заплатите снова.'],
      ['Нужно ли что-то устанавливать?', 'Нет. Humo Prep работает в браузере на телефоне, планшете или компьютере, а прогресс хранится в вашем аккаунте.'],
    ],
  },
  uz: {
    title: 'Boshlashdan oldin',
    items: [
      ['Humo Prep rasmiy SAT’mi?', 'Yo‘q. Humo Prep mustaqil platforma va College Board bilan bog‘liq emas. Imtihondan oldin Bluebook’dagi rasmiy testlarni ham ishlang.'],
      ['Mashq testidan keyingi ball rasmiymi?', 'Yo‘q. Bu shu testdagi javoblaringizga asoslangan taxminiy ball. Rasmiy SAT ballini faqat College Board beradi.'],
      ['Humo o‘zbek yoki rus tilida tushuntira oladimi?', 'Ha. Tilni sozlamalarda tanlang yoki Humo’ga shu tilda yozing. SAT atamalari haqiqiy testdagidek inglizcha qoladi.'],
      ['Humo xato qilishi mumkinmi?', 'Ha. Humo AI ustoz, u ham adashishi mumkin. Muhim javoblarni yozma tushuntirish yoki ustozingiz bilan tekshiring.'],
      ['Pro o‘z-o‘zidan uzayadimi?', 'Yo‘q. Bitta to‘lov 30 kun beradi. O‘zingiz qayta to‘lamasangiz, pul yechilmaydi.'],
      ['Biror narsa o‘rnatish kerakmi?', 'Yo‘q. Humo Prep telefon, planshet yoki kompyuter brauzerida ishlaydi, natijalaringiz akkauntingizda saqlanadi.'],
    ],
  },
}

export function Faq() {
  const t = FAQ[useLang()]
  return (
    <section id="faq" className="scroll-mt-16 border-t border-line">
      <div className="page-shell grid gap-6 py-14 sm:py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
        <h2 className="headline">{t.title}</h2>
        <div className="border-t border-line-strong">
          {t.items.map(([q, a]) => (
            <details key={q} className="group border-b border-line-strong">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-5 py-3 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <Plus className="size-5 shrink-0 text-moss transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-[42rem] pb-5 text-[16px] leading-relaxed text-moss">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

const CTA = {
  en: { title: 'Start with one question.', sub: 'Create a free account and practise today.', start: 'Start free', open: 'Open app' },
  ru: { title: 'Начните с одного вопроса.', sub: 'Создайте бесплатный аккаунт и занимайтесь уже сегодня.', start: 'Начать бесплатно', open: 'Открыть' },
  uz: { title: 'Bitta savoldan boshlang.', sub: 'Bepul akkaunt oching va bugunoq mashq qiling.', start: 'Bepul boshlash', open: 'Ochish' },
}

/** The 3D scene loads only on wide screens and only once this section is close to view. */
function useNear(ref: React.RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!ref.current || !window.matchMedia('(min-width: 1024px)').matches) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '300px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref])
  return near
}

export function Closing() {
  const { user } = useAuth()
  const t = CTA[useLang()]
  const ref = useRef<HTMLElement>(null)
  const near = useNear(ref)
  return (
    <section ref={ref} className="bg-pine text-white">
      <div className="page-shell grid items-center lg:grid-cols-2">
        <div className="py-16 sm:py-24">
          <h2 className="font-serif text-[clamp(2.2rem,4.6vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.03em] text-balance">{t.title}</h2>
          <p className="mt-4 text-[17px] text-white/75">{t.sub}</p>
          <Link to={user ? '/app' : '/signup'} className="btn mt-7 h-13 bg-white px-7 text-[16px] text-pine hover:bg-cream">
            {user ? t.open : t.start}
          </Link>
        </div>
        <div className="hidden h-[26rem] lg:block" aria-hidden>
          {near && (
            <Suspense fallback={null}>
              <HumoScene layout="compact" bg="#0b1d36" />
            </Suspense>
          )}
        </div>
      </div>
    </section>
  )
}

const FOOT = {
  en: { blurb: 'Digital SAT practice from Tashkent.', links: ['How it works', 'Results', 'Pricing', 'For schools', 'Privacy Policy', 'Terms of Service'], tm: 'SAT® is a trademark of the College Board, which is not affiliated with and does not endorse this product.' },
  ru: { blurb: 'Подготовка к Digital SAT из Ташкента.', links: ['Как это работает', 'Результаты', 'Цены', 'Для школ', 'Политика конфиденциальности', 'Условия использования'], tm: 'SAT® — товарный знак College Board, который не связан с этим продуктом и не одобряет его.' },
  uz: { blurb: 'Toshkentdan Digital SAT mashqlari.', links: ['Qanday ishlaydi', 'Natijalar', 'Narxlar', 'Maktablar uchun', 'Maxfiylik siyosati', 'Foydalanish shartlari'], tm: 'SAT® — College Board savdo belgisi; College Board bu mahsulotga aloqador emas va uni tasdiqlamaydi.' },
}

export function Footer() {
  const t = FOOT[useLang()]
  const hrefs = ['#how', '#results', '#pricing', '#schools', '/privacy', '/terms']
  return (
    <footer className="page-shell py-10">
      <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-7">
        <div>
          <HumoLogo className="h-8" />
          <p className="mt-3 text-[14.5px] text-moss">{t.blurb}</p>
        </div>
        <nav aria-label="Footer" className="flex max-w-xl flex-wrap gap-x-6 text-[14.5px]">
          {t.links.map((label, i) =>
            hrefs[i] === '#results' && !RESULTS.length ? null : (
              <a key={hrefs[i]} href={hrefs[i]} className="py-2 text-moss hover:text-pine hover:underline">
                {label}
              </a>
            ),
          )}
        </nav>
        <LangSwitch />
      </div>
      <p className="mt-8 border-t border-line pt-5 text-[13px] leading-relaxed text-moss">
        © {new Date().getFullYear()} Humo AI. {t.tm}
      </p>
    </footer>
  )
}

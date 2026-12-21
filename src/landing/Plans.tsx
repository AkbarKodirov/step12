import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Minus } from 'lucide-react'
import { FREE_LIMITS, PRICE_USD, PRO_DAYS, TELEGRAM_MANAGER, formatUzs } from '../../shared/plans.js'
import { useLang, type Lang } from './i18n'

const T = {
  en: {
    title: 'Start free. Pay when you need more.',
    sub: `Pro is one payment for ${PRO_DAYS} days. It does not renew by itself.`,
    feature: 'What you get',
    free: 'Free',
    pro: 'Pro',
    som: 'so’m',
    days: `for ${PRO_DAYS} days`,
    ctaFree: 'Start free',
    ctaPro: 'Start with Pro',
    yes: 'Included',
    no: 'Not included',
    all: 'All',
    unlimited: 'Unlimited',
    aDay: (n: number) => `${n} a day`,
    rows: { bank: 'Question bank, 5,200+ questions', tools: 'Study plan, analytics, mistakes and vocabulary', tests: 'Timed practice tests', testsFree: '3 R&W tests', papers: 'Exam papers', papersFree: '1 paper', humo: 'Ask Humo', desmos: 'Desmos Lab', blitz: 'Blitz', duel: 'Duels', lessons: 'Video lessons and courses' },
    schools: 'For schools',
    schoolsTitle: 'Give every student at your school Pro access.',
    schoolsBody: 'Send us a list of student emails and we turn on Pro for all of them together. The price depends on the number of students, so we reply with an offer.',
    form: { school: 'School name', name: 'Your name (optional)', contact: 'Phone, Telegram or email', note: 'Anything we should know? (optional)', send: 'Send request', sending: 'Sending…', done: 'Thank you. We have your request and will contact you.', err: 'We could not send this. Try again, or write to us on Telegram.', tg: 'Write to us on Telegram' },
  },
  ru: {
    title: 'Начните бесплатно. Платите, когда нужно больше.',
    sub: `Pro оплачивается один раз на ${PRO_DAYS} дней и не продлевается сам.`,
    feature: 'Что входит',
    free: 'Free',
    pro: 'Pro',
    som: 'сум',
    days: `на ${PRO_DAYS} дней`,
    ctaFree: 'Начать бесплатно',
    ctaPro: 'Начать с Pro',
    yes: 'Входит',
    no: 'Не входит',
    all: 'Все',
    unlimited: 'Без лимита',
    aDay: (n: number) => `${n} в день`,
    rows: { bank: 'Банк вопросов, 5\u00a0200+ вопросов', tools: 'План, аналитика, ошибки и словарь', tests: 'Пробные тесты на время', testsFree: '3 теста R&W', papers: 'Экзаменационные работы', papersFree: '1 работа', humo: 'Вопросы Humo', desmos: 'Desmos Lab', blitz: 'Blitz', duel: 'Дуэли', lessons: 'Видеоуроки и курсы' },
    schools: 'Для школ',
    schoolsTitle: 'Дайте доступ Pro каждому ученику вашей школы.',
    schoolsBody: 'Пришлите список почт учеников, и мы включим Pro всем сразу. Цена зависит от числа учеников, поэтому мы ответим с предложением.',
    form: { school: 'Название школы', name: 'Ваше имя (необязательно)', contact: 'Телефон, Telegram или email', note: 'Что нам важно знать? (необязательно)', send: 'Отправить заявку', sending: 'Отправляем…', done: 'Спасибо. Заявка получена, мы свяжемся с вами.', err: 'Не удалось отправить. Попробуйте ещё раз или напишите нам в Telegram.', tg: 'Написать в Telegram' },
  },
  uz: {
    title: 'Bepul boshlang. Ko‘proq kerak bo‘lganda to‘lang.',
    sub: `Pro uchun bir marta ${PRO_DAYS} kunga to‘lanadi. U o‘z-o‘zidan uzaymaydi.`,
    feature: 'Nimalar kiradi',
    free: 'Free',
    pro: 'Pro',
    som: 'so‘m',
    days: `${PRO_DAYS} kun uchun`,
    ctaFree: 'Bepul boshlash',
    ctaPro: 'Pro bilan boshlash',
    yes: 'Kiradi',
    no: 'Kirmaydi',
    all: 'Hammasi',
    unlimited: 'Cheksiz',
    aDay: (n: number) => `Kuniga ${n} ta`,
    rows: { bank: 'Savollar banki, 5\u00a0200+ savol', tools: 'O‘quv reja, tahlil, xatolar va lug‘at', tests: 'Vaqtli mashq testlari', testsFree: '3 ta R&W testi', papers: 'Imtihon variantlari', papersFree: '1 ta variant', humo: 'Humo’dan so‘rash', desmos: 'Desmos Lab', blitz: 'Blitz', duel: 'Duellar', lessons: 'Video darslar va kurslar' },
    schools: 'Maktablar uchun',
    schoolsTitle: 'Maktabingizdagi har bir o‘quvchiga Pro bering.',
    schoolsBody: 'O‘quvchilar email ro‘yxatini yuboring, biz hammasiga birdaniga Pro yoqamiz. Narx o‘quvchilar soniga bog‘liq, shuning uchun taklif bilan javob beramiz.',
    form: { school: 'Maktab nomi', name: 'Ismingiz (ixtiyoriy)', contact: 'Telefon, Telegram yoki email', note: 'Bilishimiz kerak bo‘lgan narsa bormi? (ixtiyoriy)', send: 'So‘rov yuborish', sending: 'Yuborilmoqda…', done: 'Rahmat. So‘rovingiz bizga yetib keldi, siz bilan bog‘lanamiz.', err: 'Yuborib bo‘lmadi. Qayta urinib ko‘ring yoki Telegram’da yozing.', tg: 'Telegram’da yozish' },
  },
}

function SchoolForm({ t }: { t: (typeof T)[Lang]['form'] }) {
  const [v, setV] = useState({ school: '', name: '', contact: '', note: '' })
  const [st, setSt] = useState<'idle' | 'sending' | 'done' | 'err'>('idle')
  async function send(e: React.FormEvent) {
    e.preventDefault()
    setSt('sending')
    try {
      const r = await fetch('/api/schools-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) })
      setSt(r.ok ? 'done' : 'err')
    } catch {
      setSt('err')
    }
  }
  if (st === 'done')
    return (
      <p role="status" className="rounded-[10px] border border-emerald-700 bg-emerald-50 px-4 py-4 text-[15.5px] font-medium text-emerald-900">
        {t.done}
      </p>
    )
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value })
  return (
    <form onSubmit={send} className="grid gap-4 sm:grid-cols-2">
      <label>
        <span className="field-label">{t.school}</span>
        <input required className="field" autoComplete="organization" value={v.school} onChange={set('school')} />
      </label>
      <label>
        <span className="field-label">{t.name}</span>
        <input className="field" autoComplete="name" value={v.name} onChange={set('name')} />
      </label>
      <label className="sm:col-span-2">
        <span className="field-label">{t.contact}</span>
        <input required className="field" value={v.contact} onChange={set('contact')} />
      </label>
      <label className="sm:col-span-2">
        <span className="field-label">{t.note}</span>
        <textarea rows={3} className="field" value={v.note} onChange={set('note')} />
      </label>
      {st === 'err' && (
        <p role="alert" className="text-[14.5px] text-red-800 sm:col-span-2">
          {t.err}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
        <button disabled={st === 'sending'} className="btn btn-dark h-12 px-6 text-[15px] disabled:opacity-60">
          {st === 'sending' ? t.sending : t.send}
        </button>
        <a href={TELEGRAM_MANAGER} target="_blank" rel="noreferrer" className="py-2 text-[14.5px] font-semibold underline underline-offset-4">
          {t.tg}
        </a>
      </div>
    </form>
  )
}

export function Plans() {
  const t = T[useLang()]
  const r = t.rows
  const rows: [string, string | boolean, string | boolean][] = [
    [r.bank, true, true],
    [r.tools, true, true],
    [r.tests, r.testsFree, t.all],
    [r.papers, r.papersFree, t.all],
    [r.humo, t.aDay(FREE_LIMITS.humo), t.unlimited],
    [r.desmos, t.aDay(FREE_LIMITS.desmos), t.unlimited],
    [r.blitz, t.aDay(FREE_LIMITS.blitz), t.unlimited],
    [r.duel, t.aDay(FREE_LIMITS.duel), t.unlimited],
    [r.lessons, false, true],
  ]
  const cell = (v: string | boolean) =>
    typeof v === 'string' ? (
      v
    ) : (
      <>
        {v ? <Check className="inline size-[18px] text-emerald-700" strokeWidth={2.5} aria-hidden /> : <Minus className="inline size-[18px] text-moss" aria-hidden />}
        <span className="sr-only">{v ? t.yes : t.no}</span>
      </>
    )
  return (
    <section id="pricing" className="scroll-mt-16 border-t border-line">
      <div className="page-shell py-14 sm:py-20">
        <h2 className="headline max-w-2xl">{t.title}</h2>
        <p className="mt-3 text-[16.5px] text-moss">{t.sub}</p>

        <table className="mt-9 w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[42%] sm:w-1/2" />
            <col />
            <col />
          </colgroup>
          <thead className="align-bottom">
            <tr className="border-b border-pine">
              <th scope="col" className="pb-4 text-[14px] font-normal text-moss">
                {t.feature}
              </th>
              <th scope="col" className="px-2 pb-4 sm:px-6">
                <span className="block text-[15px] font-semibold">{t.free}</span>
                <span className="mt-1 block font-display text-[clamp(1.2rem,4.9vw,2.5rem)] font-semibold leading-none tracking-[-0.03em]">0</span>
                <span className="mt-1.5 block text-[12.5px] font-normal text-moss sm:text-[14px]">{t.som}</span>
              </th>
              <th scope="col" className="rounded-t-[16px] bg-navy px-2 pb-4 pt-5 text-white sm:px-6">
                <span className="block text-[15px] font-semibold text-[#f6c677]">{t.pro}</span>
                <span className="mt-1 block whitespace-nowrap font-display text-[clamp(1.2rem,4.9vw,2.5rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums">{formatUzs()}</span>
                <span className="mt-1.5 block text-[12.5px] font-normal text-white/80 sm:text-[14px]">
                  {t.som} {t.days}, ≈ ${PRICE_USD}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="text-[14.5px] sm:text-[16px]">
            {rows.map(([name, a, b]) => (
              <tr key={name} className="border-b border-line">
                <th scope="row" className="py-3.5 pr-2 font-normal">
                  {name}
                </th>
                <td className="px-2 py-3.5 text-moss sm:px-6">{cell(a)}</td>
                <td className="bg-card px-2 py-3.5 font-medium sm:px-6">{cell(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-6 flex flex-wrap gap-3 sm:justify-end">
          <Link to="/signup" className="btn btn-ghost h-12 flex-1 px-6 text-[15px] sm:flex-none">
            {t.ctaFree}
          </Link>
          <Link to="/signup" className="btn btn-dark h-12 flex-1 px-6 text-[15px] sm:flex-none">
            {t.ctaPro}
          </Link>
        </div>

        <div id="schools" className="mt-16 grid scroll-mt-20 gap-8 rounded-[16px] border border-line-strong bg-card p-5 sm:p-9 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="text-[14px] font-semibold text-crimson">{t.schools}</p>
            <h3 className="headline mt-2 !text-[clamp(1.6rem,2.6vw,2.1rem)]">{t.schoolsTitle}</h3>
            <p className="mt-3 max-w-[32rem] text-[16px] leading-relaxed text-moss">{t.schoolsBody}</p>
          </div>
          <SchoolForm t={t.form} />
        </div>
      </div>
    </section>
  )
}

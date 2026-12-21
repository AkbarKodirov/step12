import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Mascot } from '../../brand/Mascot'
import { useLang, type Lang } from '../i18n'
import { RESULTS, type StudentResult as Student } from './data'

const T = {
  en: {
    title: 'Students, scores and the reports behind them.',
    lead: 'Open a student’s SAT score report and check the number yourself.',
    more: 'More results with reports',
    others: 'Also from Humo students',
    othersNote: 'We have not published score reports for these results.',
    total: 'Total',
    rw: 'Reading and Writing',
    math: 'Math',
    tested: 'Tested',
    open: 'View score report',
    openFor: (n: string) => `View ${n}’s score report`,
    close: 'Close',
    edited: 'Edited copy: grade, record number and QR code removed.',
    alt: (s: Student) => `SAT score report for ${s.name}: total ${s.total}, Reading and Writing ${s.rw}, Math ${s.math}`,
    before: 'Earlier official score',
    note: 'These are individual results. They do not promise the same score for everyone.',
  },
  ru: {
    title: 'Ученики, баллы и отчёты, которые их подтверждают.',
    lead: 'Откройте отчёт SAT ученика и проверьте балл сами.',
    more: 'Другие результаты с отчётами',
    others: 'Ещё ученики Humo',
    othersNote: 'Отчёты для этих результатов мы не публиковали.',
    total: 'Итого',
    rw: 'Reading and Writing',
    math: 'Math',
    tested: 'Дата теста',
    open: 'Посмотреть отчёт',
    openFor: (n: string) => `Посмотреть отчёт о баллах: ${n}`,
    close: 'Закрыть',
    edited: 'Отредактированная копия: убраны класс, номер записи и QR-код.',
    alt: (s: Student) => `Отчёт SAT, ${s.name}: всего ${s.total}, Reading and Writing ${s.rw}, Math ${s.math}`,
    before: 'Предыдущий официальный балл',
    note: 'Это личные результаты учеников. Они не обещают такой же балл каждому.',
  },
  uz: {
    title: 'O‘quvchilar, ballar va ularni tasdiqlovchi hisobotlar.',
    lead: 'O‘quvchining SAT hisobotini oching va ballni o‘zingiz tekshiring.',
    more: 'Hisoboti bor boshqa natijalar',
    others: 'Humo’ning boshqa o‘quvchilari',
    othersNote: 'Bu natijalarning hisobotlari e’lon qilinmagan.',
    total: 'Jami',
    rw: 'Reading and Writing',
    math: 'Math',
    tested: 'Test sanasi',
    open: 'Hisobotni ko‘rish',
    openFor: (n: string) => `${n}ning ball hisobotini ko‘rish`,
    close: 'Yopish',
    edited: 'Tahrirlangan nusxa: sinf, yozuv raqami va QR-kod olib tashlangan.',
    alt: (s: Student) => `${s.name}ning SAT hisoboti: jami ${s.total}, Reading and Writing ${s.rw}, Math ${s.math}`,
    before: 'Oldingi rasmiy ball',
    note: 'Bular alohida o‘quvchilarning natijalari. Hammaga bir xil ball va’da qilinmaydi.',
  },
}

const MONTHS_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr']
function day([y, m, d]: [number, number, number], l: Lang) {
  if (l === 'uz') return `${y}-yil ${d}-${MONTHS_UZ[m - 1]}`
  return new Intl.DateTimeFormat(l === 'ru' ? 'ru-RU' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(Date.UTC(y, m - 1, d))
}

/** Colours from the night scene. */
const GROUNDS = ['bg-[#1a7285]', 'bg-[#4a3a72]', 'bg-[#c9946a]']

type Proven = Student & { report: NonNullable<Student['report']> }
const proven = RESULTS.filter((s): s is Proven => !!s.report)
const others = RESULTS.filter((s) => !s.report)

/** A section score on the real 200-800 scale. */
function Section({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-[14px] text-white/85">{label}</dt>
        <dd className="text-[17px] font-semibold tabular-nums">{value}</dd>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/20" aria-hidden>
        <div className="h-full rounded-full bg-[#f6c677]" style={{ width: `${((value - 200) / 600) * 100}%` }} />
      </div>
    </div>
  )
}

/** The student's own words when we have them. Until then, a plain fact from the report, never in quotation marks. */
function Words({ student, className }: { student: Student; className: string }) {
  const l = useLang()
  const quote = student.quote && (student.quote[l] ?? student.quote.original)
  if (quote) return <q className={`block font-display font-semibold ${className}`}>{quote}</q>
  return student.line ? <span className={`block font-medium ${className}`}>{student.line[l]}</span> : null
}

function ReportDialog({ student, onClose }: { student: Proven; onClose: () => void }) {
  const l = useLang()
  const t = T[l]
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    // a modal <dialog> traps focus, closes on Escape and gives focus back to the button that opened it
    ref.current?.showModal()
    const before = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = before
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={t.openFor(student.name)}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-auto w-[min(60rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-[14px] bg-card p-0 text-pine backdrop:bg-ink/70"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line py-2 pl-5 pr-2">
        <p className="text-[15px] font-semibold">
          {student.name}, {student.total}
        </p>
        <button type="button" onClick={() => ref.current?.close()} aria-label={t.close} className="grid size-11 place-items-center rounded-[10px] text-moss hover:bg-soft">
          <X className="size-5" />
        </button>
      </div>
      <div className="max-h-[78vh] overflow-auto bg-white">
        {/* on phones the report keeps a readable size and scrolls sideways inside this box */}
        <img src={student.report.src} width={student.report.width} height={student.report.height} alt={t.alt(student)} className="h-auto w-full min-w-[620px]" />
      </div>
      <div className="border-t border-line px-5 py-3">
        <Words student={student} className="text-[15.5px] leading-snug" />
        <p className="mt-1 text-[13px] text-moss">{t.edited}</p>
      </div>
    </dialog>
  )
}

export function Results() {
  const l = useLang()
  const t = T[l]
  const [open, setOpen] = useState<Proven | null>(null)
  if (!proven.length) return null
  const [top, ...rest] = proven
  return (
    <section id="results" className="scroll-mt-16 bg-card">
      <div className="page-shell py-14 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="headline">{t.title}</h2>
          <p className="mt-3 text-[16.5px] leading-relaxed text-moss">{t.lead}</p>
        </div>

        <article className="mt-10 grid gap-8 rounded-[20px] bg-[#8f0b2e] p-5 text-white sm:p-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:p-12">
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-4">
              {top.portrait && <img src={top.portrait.src} width={top.portrait.width} height={top.portrait.height} alt={top.name} className="size-20 rounded-[14px] object-cover" />}
              <div>
                <h3 className="text-[22px] font-semibold">{top.name}</h3>
                {top.date && (
                  <p className="text-[14px] text-white/80">
                    {t.tested}: {day(top.date, l)}
                  </p>
                )}
              </div>
              <Mascot pose="celebrate" className="size-20 shrink-0 sm:size-28" />
            </div>
            <p className="mt-5 font-display text-[clamp(5.5rem,13vw,9rem)] font-semibold leading-[0.86] tracking-[-0.045em] tabular-nums">
              <span className="sr-only">{t.total}: </span>
              {top.total}
            </p>
            {top.start && (
              <p className="mt-4 text-[14.5px] text-white/85">
                {t.before}: <span className="font-semibold text-white">{top.start.total}</span>, {day(top.start.date, l)}
              </p>
            )}
            <dl className="mt-7 max-w-md space-y-4">
              <Section label={t.rw} value={top.rw} />
              <Section label={t.math} value={top.math} />
            </dl>
          </div>

          <figure>
            <button type="button" onClick={() => setOpen(top)} aria-label={t.openFor(top.name)} className="group block w-full overflow-hidden rounded-[14px] bg-white text-left text-pine shadow-[0_20px_44px_-12px_rgb(40_0_12/0.6)]">
              <img src={top.report.src} width={top.report.width} height={top.report.height} alt={t.alt(top)} loading="lazy" decoding="async" className="h-auto w-full" />
              <span className="flex min-h-11 items-center border-t border-line bg-card px-4 text-[14px] font-semibold text-jg-600 group-hover:underline">{t.open}</span>
            </button>
            <figcaption>
              <Words student={top} className="mt-4 text-[19px] leading-snug" />
              <p className="mt-2 text-[13px] text-white/80">{t.edited}</p>
            </figcaption>
          </figure>
        </article>

        {rest.length > 0 && (
          <>
            <h3 className="mt-14 text-[17px] font-semibold">{t.more}</h3>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((s, i) => (
                <li key={s.id}>
                  <button type="button" onClick={() => setOpen(s)} aria-label={`${s.name}, ${s.total}. ${t.openFor(s.name)}`} className="group flex h-full w-full flex-col overflow-hidden rounded-[16px] border border-line bg-card text-left transition-shadow hover:shadow-[0_14px_34px_-14px_rgb(11_29_54/0.4)]">
                    {/* the top of the report on a coloured ground, like a certificate pinned to a wall */}
                    <span className={`block h-32 w-full overflow-hidden px-6 pt-5 ${GROUNDS[i % GROUNDS.length]}`} aria-hidden>
                      <img src={s.report.src} width={s.report.width} height={s.report.height} alt="" loading="lazy" decoding="async" className="h-auto w-full rounded-t-[6px] transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transition-none" />
                    </span>
                    <span className="flex w-full flex-1 flex-col p-5">
                      <span className="flex items-end justify-between gap-3">
                        <span className="font-display text-[46px] font-semibold leading-none tracking-[-0.035em] tabular-nums">{s.total}</span>
                        <span className="text-right text-[13px] leading-snug tabular-nums text-moss">
                          {s.rw} R&amp;W
                          <br />
                          {s.math} Math
                        </span>
                      </span>
                      <span className="mt-3 block text-[16.5px] font-semibold">{s.name}</span>
                      {s.date && <span className="block text-[13px] text-moss">{day(s.date, l)}</span>}
                      <Words student={s} className="mt-2 text-[14.5px] leading-snug" />
                      <span className="mt-auto pt-4 text-[14px] font-semibold text-jg-600 group-hover:underline">{t.open}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {others.length > 0 && (
          <>
            <h3 className="mt-12 text-[17px] font-semibold">{t.others}</h3>
            <p className="mt-1 text-[14px] text-moss">{t.othersNote}</p>
            <ul className="mt-4 grid gap-x-10 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
              {others.map((s) => (
                <li key={s.id} className="flex items-baseline gap-4 border-b border-line py-3">
                  <span className="w-[3.4rem] shrink-0 font-display text-[22px] font-semibold tabular-nums">{s.total}</span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium">{s.name}</span>
                    <span className="block text-[13px] tabular-nums text-moss">
                      {s.rw} R&amp;W, {s.math} Math{s.date && `. ${day(s.date, l)}`}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-6 max-w-2xl text-[13.5px] text-moss">{t.note}</p>
      </div>
      {open && <ReportDialog key={open.id} student={open} onClose={() => setOpen(null)} />}
    </section>
  )
}

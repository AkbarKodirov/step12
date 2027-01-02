import { motion } from 'framer-motion'
import { FileText } from 'lucide-react'
import { Reveal } from '../components/motion'
import { useLang, type Lang } from './i18n'
import { RESULTS } from './results/data'

/** Best score first. */
const STUDENTS = [...RESULTS].sort((a, b) => b.total - a.total)

const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
}
const fmtDate = (l: Lang, [y, m, d]: [number, number, number]) => (l === 'en' ? `${MONTHS.en[m - 1]} ${d}, ${y}` : l === 'ru' ? `${d} ${MONTHS.ru[m - 1]} ${y}` : `${d}-${MONTHS.uz[m - 1]}, ${y}`)

const TX = {
  title: { en: 'Real students. Real SAT scores.', ru: 'Настоящие ученики. Настоящие баллы SAT.', uz: 'Haqiqiy o‘quvchilar. Haqiqiy SAT ballari.' },
  sub: {
    en: 'Students who prepared with Humo AI, with the scores they got on test day.',
    ru: 'Ученики, которые готовились с Humo AI, и баллы, которые они получили на экзамене.',
    uz: 'Humo AI bilan tayyorlangan o‘quvchilar va ular imtihonda olgan ballar.',
  },
  rw: { en: 'English', ru: 'Английский', uz: 'Ingliz tili' },
  math: { en: 'Math', ru: 'Математика', uz: 'Matematika' },
  total: { en: 'Total', ru: 'Итого', uz: 'Jami' },
  report: { en: 'Score report', ru: 'Отчёт о баллах', uz: 'Ball hisoboti' },
  reportNote: { en: 'private details removed', ru: 'личные данные скрыты', uz: 'shaxsiy ma’lumotlar olib tashlangan' },
}

function initials(n: string) {
  return n
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function Results() {
  const l = useLang()
  return (
    <section id="results" className="scroll-mt-20 border-t border-white/[0.07] py-10 sm:py-14">
      <div className="page-shell">
        <Reveal className="max-w-2xl">
          <h2 className="display text-[clamp(1.9rem,4vw,3.1rem)]">{TX.title[l]}</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-white/55">{TX.sub[l]}</p>
        </Reveal>
      </div>
      {/* phones swipe sideways; wider screens show a grid */}
      <ul className="page-shell mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
        {STUDENTS.map((s, i) => (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ delay: (i % 4) * 0.07, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="panel flex w-[82%] shrink-0 snap-center flex-col rounded-[22px] p-5 sm:w-auto"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-jg-500/15 text-[13px] font-semibold text-jg-300">{initials(s.name)}</span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold tracking-tight">{s.name}</p>
                {s.date && <p className="text-[12px] text-white/60">{fmtDate(l, s.date)}</p>}
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between gap-3 border-y border-white/[0.07] py-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/40">{TX.total[l]}</p>
                <p className="font-serif text-[34px] leading-none tabular-nums">{s.total}</p>
              </div>
              <div className="flex gap-4 text-right">
                <div>
                  <p className="text-[11px] text-white/40">{TX.rw[l]}</p>
                  <p className="text-[18px] font-semibold tabular-nums text-jg-300">{s.rw}</p>
                </div>
                <div>
                  <p className="text-[11px] text-white/40">{TX.math[l]}</p>
                  <p className="text-[18px] font-semibold tabular-nums text-jg-300">{s.math}</p>
                </div>
              </div>
            </div>
            <p className="mt-4 flex-1 text-[14px] leading-relaxed text-white/70">{s.quote && `“${s.quote[l] ?? s.quote.original}”`}</p>
            {s.tags && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {s.tags[l].map((t) => (
                  <span key={t} className="rounded-full border border-jg-500/30 bg-jg-500/10 px-2.5 py-0.5 text-[11.5px] text-jg-200">
                    {t}
                  </span>
                ))}
              </div>
            )}
            {s.report && (
              <a href={s.report.src} target="_blank" rel="noreferrer" aria-label={`${TX.report[l]}, ${s.name} (${TX.reportNote[l]})`} title={TX.reportNote[l]} className="mt-4 block py-1.5 text-[13px] font-medium text-white/75 underline-offset-4 hover:text-white hover:underline">
                {s.report.inCard && <img src={s.report.src} width={s.report.width} height={s.report.height} alt="" loading="lazy" decoding="async" className="mb-2.5 h-auto w-full rounded-lg bg-white" />}
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="size-4 text-jg-300" aria-hidden /> {TX.report[l]}
                </span>
              </a>
            )}
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

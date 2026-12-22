import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, FileText, X } from 'lucide-react'
import { useLang, type Lang } from '../i18n'
import { clickedOutside } from '../MobileMenu'
import { RESULTS, type StudentResult as Student } from './data'

const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
}
const fmtDate = (l: Lang, [y, m, d]: [number, number, number]) => (l === 'en' ? `${MONTHS.en[m - 1]} ${d}, ${y}` : l === 'ru' ? `${d} ${MONTHS.ru[m - 1]} ${y}` : `${d}-${MONTHS.uz[m - 1]}, ${y}`)

const TX = {
  eyebrow: { en: 'THE SCORE MAP', ru: 'КАРТА БАЛЛОВ', uz: 'BALLAR XARITASI' },
  title: { en: 'Every point has a story.', ru: 'За каждым баллом — история.', uz: 'Har bir ball ortida hikoya bor.' },
  sub: {
    en: 'Choose a student on the SAT scale to see their result, section scores and what helped them prepare.',
    ru: 'Выберите ученика на шкале SAT, чтобы увидеть результат, баллы по разделам и то, что помогло.',
    uz: 'Natija, bo‘lim ballari va tayyorgarlikda nima yordam berganini ko‘rish uchun SAT shkalasidan o‘quvchini tanlang.',
  },
  rw: { en: 'Reading & Writing', ru: 'Чтение и письмо', uz: 'Reading & Writing' },
  math: { en: 'Math', ru: 'Математика', uz: 'Matematika' },
  total: { en: 'Total SAT score', ru: 'Общий балл SAT', uz: 'Umumiy SAT bali' },
  used: { en: 'What helped', ru: 'Что помогло', uz: 'Nima yordam berdi' },
  tested: { en: 'Tested', ru: 'Дата экзамена', uz: 'Imtihon sanasi' },
  report: { en: 'Report not published', ru: 'Отчёт не опубликован', uz: 'Hisobot chop etilmagan' },
  view: { en: 'View score report', ru: 'Посмотреть отчёт', uz: 'Ball hisobotini ko‘rish' },
  download: { en: 'Download redacted copy', ru: 'Скачать копию без личных данных', uz: 'Shaxsiy ma’lumotsiz nusxani yuklash' },
  close: { en: 'Close', ru: 'Закрыть', uz: 'Yopish' },
  documented: { en: 'Documented result', ru: 'Результат с отчётом', uz: 'Hisobotli natija' },
  redacted: { en: 'Public copy: grade, record locator and QR panel removed.', ru: 'Публичная копия: класс, номер записи и QR-код удалены.', uz: 'Ommaviy nusxa: sinf, yozuv raqami va QR-kod olib tashlangan.' },
  promise: { en: 'Individual results. They do not promise the same score for everyone.', ru: 'Индивидуальные результаты. Они не обещают такой же балл каждому.', uz: 'Shaxsiy natijalar. Ular hammaga bir xil ball va’da qilmaydi.' },
}

const ranked = [...RESULTS].sort((a, b) => b.total - a.total)
const position = (score: number) => ((score - 1150) / 400) * 100

export function Results() {
  const l = useLang()
  const [selectedId, setSelectedId] = useState(ranked[0].id)
  const [open, setOpen] = useState<Student | null>(null)
  const selected = ranked.find((s) => s.id === selectedId) ?? ranked[0]
  const report = selected.report
  const quote = selected.quote && (selected.quote[l] ?? selected.quote.original)
  return (
    <>
    <section id="results" className="score-map" aria-labelledby="score-map-title">
      <div className="page-shell">
        <div className="score-map-heading">
          <div><p className="score-map-eyebrow">{TX.eyebrow[l]}</p><h2 id="score-map-title">{TX.title[l]}</h2></div>
          <p>{TX.sub[l]}</p>
        </div>

        <div className="score-scale" role="group" aria-label="Student scores from 1150 to 1550">
          <div className="score-scale-line" aria-hidden="true" />
          {[1200, 1300, 1400, 1500].map((n) => <span className="score-tick" key={n} style={{ left: `${position(n)}%` }}>{n}</span>)}
          {ranked.map((s, i) => (
              <button key={s.id} type="button" className={`score-pin ${s.id === selected.id ? 'active' : ''} ${i % 2 ? 'low' : ''}`} style={{ left: `${position(s.total)}%` }} aria-pressed={s.id === selected.id} aria-label={`${s.name}, ${s.total}`} onClick={() => setSelectedId(s.id)}>
                <span>{initials(s.name)}</span><strong>{s.total}</strong>
              </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.article key={selected.id} className={`score-story ${report ? 'has-report' : ''}`} initial={{ opacity: 0, y: 18, rotateX: -4 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}>
            <div className="score-story-person">
              <span className="score-monogram" aria-hidden="true">{initials(selected.name)}</span>
              <div><h3>{selected.name}</h3>{selected.date && <p>{TX.tested[l]}: {fmtDate(l, selected.date)}</p>}</div>
            </div>
            <div className="score-story-total"><span>{TX.total[l]}</span><strong>{selected.total}</strong><small>/ 1600</small></div>
            <div className="score-sections">
              {[{ label: TX.rw[l], value: selected.rw }, { label: TX.math[l], value: selected.math }].map((section) => (
                <div key={section.label}><p><span>{section.label}</span><strong>{section.value}</strong></p><div className="score-bar" aria-hidden="true"><motion.span initial={{ width: 0 }} animate={{ width: `${((section.value - 200) / 600) * 100}%` }} transition={{ delay: 0.1, duration: 0.65 }} /></div></div>
              ))}
            </div>
            {/* a fact from the scores until the student sends their own words */}
            <blockquote>{quote ? `“${quote}”` : selected.line?.[l]}</blockquote>
            {report && (
              <div className="score-proof">
                <div>
                  <span className="score-proof-label"><FileText size={13} />{TX.documented[l]}</span>
                  <p>{TX.redacted[l]}</p>
                  <button type="button" className="score-report-button" onClick={() => setOpen(selected)}>{TX.view[l]}<ArrowUpRight size={16} /></button>
                </div>
                <img src={report.src} alt={reportAlt(selected)} width={report.width} height={report.height} />
              </div>
            )}
            <div className="score-story-footer">
              <div>{selected.tags && <><span>{TX.used[l]}</span>{selected.tags[l].map((t) => <b key={t}>{t}</b>)}</>}</div>
              <p className="score-report-status"><FileText size={16} aria-hidden="true" />{report ? TX.documented[l] : TX.report[l]}</p>
            </div>
          </motion.article>
        </AnimatePresence>
        <p className="score-promise">{TX.promise[l]}</p>
      </div>
    </section>
    {open?.report && <ReportViewer key={open.id} student={open} report={open.report} lang={l} onClose={() => setOpen(null)} />}
    </>
  )
}

function initials(n: string) {
  return n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

const reportAlt = (s: Student) => `Redacted SAT score report for ${s.name}: total ${s.total}, Reading and Writing ${s.rw}, Math ${s.math}`

function ReportViewer({ student, report, lang, onClose }: { student: Student; report: NonNullable<Student['report']>; lang: Lang; onClose: () => void }) {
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
    <dialog ref={ref} className="home-dialog score-report-dialog" aria-labelledby="score-report-title" onClose={onClose} onClick={(e) => clickedOutside(e) && ref.current?.close()}>
      <h2 id="score-report-title">{student.name} · {student.total}</h2>
      <p>{TX.redacted[lang]}</p>
      <button type="button" className="home-dialog-close" aria-label={TX.close[lang]} onClick={() => ref.current?.close()}><X size={18} /></button>
      <div className="score-report-page"><img src={report.src} alt={reportAlt(student)} width={report.width} height={report.height} /></div>
      <a className="score-report-download" href={report.src} download={`${student.id}-redacted-sat-report.webp`}>{TX.download[lang]}<ArrowUpRight size={16} /></a>
    </dialog>
  )
}

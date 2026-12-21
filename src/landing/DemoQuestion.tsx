import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { DesmosScreen } from '../desmos/DesmosScreen'
import type { DesmosScreen as Screen } from '../../shared/desmos-render.js'
import { LANGS, useLang, type Lang } from './i18n'
import sample from './desmosSample.json'

const SAMPLE = { ...(sample as unknown as Screen), title: 'y = 3(x − 2) and y = 2x + 5' }

type L3 = Record<Lang, string>
/** A line of working. `wrong` is what the student wrote; `text` is the correct line. */
type Step = { text: string; wrong?: string }
type Choice = { label: string; value: string; correct?: boolean; steps: Step[]; why: L3 }

/** An original Humo question with prepared explanations. Nothing here calls the AI. */
const CHOICES: Choice[] = [
  {
    label: 'A',
    value: '−1',
    steps: [{ text: '3x − 6 = 2x + 5' }, { text: '3x − 2x = 5 + 6', wrong: '3x − 2x = 5 − 6' }, { text: 'x = 11' }],
    why: {
      en: 'You opened the brackets correctly. The slip came next: when −6 moves to the other side, it becomes +6.',
      ru: 'Скобки вы раскрыли верно. Ошибка на следующем шаге: при переносе в другую часть −6 становится +6.',
      uz: 'Qavsni to‘g‘ri ochgansiz. Xato keyingi qadamda: −6 tenglamaning narigi tomoniga o‘tganda +6 bo‘ladi.',
    },
  },
  {
    label: 'B',
    value: '7',
    steps: [{ text: '3x − 6 = 2x + 5', wrong: '3x − 2 = 2x + 5' }, { text: '3x − 2x = 5 + 6' }, { text: 'x = 11' }],
    why: {
      en: 'The 3 multiplies both terms in the brackets, not only x. So 3 times −2 gives −6. The rest of your work was fine.',
      ru: 'Число 3 умножается на оба слагаемых в скобках, а не только на x. Поэтому 3 · (−2) = −6. Остальное вы сделали верно.',
      uz: '3 faqat x ga emas, qavs ichidagi ikkala hadga ko‘paytiriladi. Shuning uchun 3 · (−2) = −6. Qolgan qadamlaringiz to‘g‘ri.',
    },
  },
  {
    label: 'C',
    value: '11',
    correct: true,
    steps: [{ text: '3x − 6 = 2x + 5' }, { text: '3x − 2x = 5 + 6' }, { text: 'x = 11' }],
    why: {
      en: 'Correct. A quick check: 3(11 − 2) = 27 and 2(11) + 5 = 27. Both sides match.',
      ru: 'Верно. Быстрая проверка: 3(11 − 2) = 27 и 2(11) + 5 = 27. Обе части равны.',
      uz: 'To‘g‘ri. Tez tekshiruv: 3(11 − 2) = 27 va 2(11) + 5 = 27. Ikkala tomon teng.',
    },
  },
  {
    label: 'D',
    value: '11/2',
    steps: [{ text: '3x − 6 = 2x + 5' }, { text: 'x = 11', wrong: '2x = 11' }],
    why: {
      en: 'You moved the numbers correctly, but 3x − 2x is x, not 2x. That is why your answer came out half as big.',
      ru: 'Числа вы перенесли верно, но 3x − 2x равно x, а не 2x. Поэтому ответ получился вдвое меньше.',
      uz: 'Sonlarni to‘g‘ri ko‘chirgansiz, lekin 3x − 2x = x bo‘ladi, 2x emas. Shuning uchun javob ikki baravar kichik chiqdi.',
    },
  },
]

const T = {
  en: { label: 'Try a question', meta: 'Math, Algebra', hint: 'Choose an answer. A wrong one shows you more.', right: 'Correct', wrong: 'Not quite', found: 'Here is the step to fix', lang: 'Explanation language', desmos: 'See the Desmos method', hide: 'Hide Desmos', two: 'Type each side as its own line. The graphs cross at x = 11, so that is the answer.', again: 'Try another answer', note: 'Sample question with explanations prepared in advance.' },
  ru: { label: 'Попробуйте вопрос', meta: 'Math, Algebra', hint: 'Выберите ответ. На неверном видно больше.', right: 'Верно', wrong: 'Не совсем', found: 'Шаг, который нужно исправить', lang: 'Язык объяснения', desmos: 'Решение в Desmos', hide: 'Скрыть Desmos', two: 'Введите каждую часть отдельной строкой. Графики пересекаются при x = 11, это и есть ответ.', again: 'Попробовать другой ответ', note: 'Пример вопроса с заранее подготовленными объяснениями.' },
  uz: { label: 'Savolni sinab ko‘ring', meta: 'Math, Algebra', hint: 'Javobni tanlang. Noto‘g‘risi ko‘proq narsani ko‘rsatadi.', right: 'To‘g‘ri', wrong: 'Unchalik emas', found: 'Tuzatish kerak bo‘lgan qadam', lang: 'Tushuntirish tili', desmos: 'Desmos usulini ko‘rish', hide: 'Desmosni yashirish', two: 'Har bir tomonni alohida qatorga yozing. Grafiklar x = 11 da kesishadi, javob shu.', again: 'Boshqa javobni sinash', note: 'Tushuntirishlari oldindan tayyorlangan namunaviy savol.' },
}

export function DemoQuestion() {
  const page = useLang()
  const t = T[page]
  const [picked, setPicked] = useState<Choice | null>(null)
  const [graph, setGraph] = useState(false)
  const [own, setOwn] = useState<Lang | null>(null)
  const l = own ?? page

  return (
    <section id="try" aria-label={t.label} className="relative scroll-mt-24 rounded-[16px] bg-card shadow-[0_24px_60px_-12px_rgb(3_10_24/0.55)]">
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 text-[13px] sm:px-7">
        <span className="font-semibold">{t.label}</span>
        <span className="text-moss">{t.meta}</span>
      </div>
      <div className="p-5 sm:p-7">
        <p lang="en" className="font-serif text-[20px] leading-snug sm:text-[22px]">
          If <span className="whitespace-nowrap">3(x − 2) = 2x + 5</span>, what is the value of x?
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {CHOICES.map((c) => {
            const on = picked?.value === c.value
            const tone = on ? (c.correct ? 'border-emerald-700 bg-emerald-50' : 'border-red-700 bg-red-50') : 'border-line-strong hover:border-pine'
            return (
              <button key={c.value} type="button" onClick={() => setPicked(c)} aria-pressed={on} className={`flex min-h-13 items-center gap-3 rounded-[10px] border-[1.5px] px-3.5 text-left text-[17px] transition-colors ${tone}`}>
                <span className={`grid size-7 shrink-0 place-items-center rounded-full border text-[13px] font-semibold ${on ? (c.correct ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-red-700 bg-red-700 text-white') : 'border-line-strong text-moss'}`}>
                  {on ? c.correct ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <X className="size-4" strokeWidth={3} aria-hidden /> : c.label}
                </span>
                <span className="font-serif tabular-nums">{c.value}</span>
              </button>
            )
          })}
        </div>

        <div aria-live="polite">
          {!picked && <p className="mt-5 text-[14px] text-moss">{t.hint}</p>}
          {picked && (
            <div className="mt-6 border-t border-line pt-5">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p className={`text-[15px] font-semibold ${picked.correct ? 'text-emerald-800' : 'text-red-800'}`}>{picked.correct ? t.right : `${t.wrong}. ${t.found}`}</p>
                <div role="group" aria-label={t.lang} className="flex gap-1">
                  {LANGS.map((x) => (
                    <button key={x.id} type="button" aria-pressed={l === x.id} onClick={() => setOwn(x.id)} className={`h-8 rounded-[8px] px-2.5 text-[13px] font-semibold ${l === x.id ? 'bg-pine text-white' : 'text-moss hover:bg-soft'}`}>
                      {x.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* the student's own working, marked like a teacher would: the wrong line struck out, the right one beside it */}
              <ol className="mt-4 space-y-2 font-serif text-[18px]">
                {picked.steps.map((s, i) => (
                  <li key={i} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
                    {s.wrong ? (
                      <>
                        <del className="text-moss decoration-crimson decoration-2">{s.wrong}</del>
                        <ins className="font-medium text-crimson no-underline">{s.text}</ins>
                      </>
                    ) : (
                      <span>{s.text}</span>
                    )}
                  </li>
                ))}
              </ol>
              <p lang={l} className="mt-4 max-w-[34rem] text-[16px] leading-relaxed">
                {picked.why[l]}
              </p>
              {graph && (
                <div className="mt-5">
                  <p lang={l} className="mb-3 text-[15px] leading-relaxed text-moss">
                    {T[l].two}
                  </p>
                  <DesmosScreen screen={SAMPLE} compact />
                </div>
              )}
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button type="button" aria-expanded={graph} onClick={() => setGraph(!graph)} className="btn btn-ghost h-11 px-4 text-[14.5px]">
                  {graph ? t.hide : t.desmos}
                </button>
                <button type="button" onClick={() => { setPicked(null); setGraph(false) }} className="btn h-11 px-3 text-[14.5px] text-moss hover:text-pine">
                  {t.again}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="border-t border-line px-5 py-3 text-[12.5px] text-moss sm:px-7">{t.note}</p>
    </section>
  )
}

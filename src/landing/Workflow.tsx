import { Mascot } from '../brand/Mascot'
import { useLang, type Lang } from './i18n'

type L3 = Record<Lang, string>

const TITLE: L3 = { en: 'One loop, repeated until test day.', ru: 'Один цикл, который повторяется до экзамена.', uz: 'Imtihon kunigacha takrorlanadigan bitta sikl.' }

/** Ground colour behind each screen, and the bird beside it. */
const TILES = [
  { bg: 'bg-[#1a7285]', pose: 'cheer' },
  { bg: 'bg-[#4a3a72]', pose: 'thinking' },
  { bg: 'bg-[#d9a878]', pose: 'reading' },
] as const

/** Real screens of the app, taken with a made-up test account. */
const STEPS: { img: string; alt: L3; title: L3; body: L3 }[] = [
  {
    img: 'test',
    alt: { en: 'Humo test result page with an estimated section score and a breakdown by topic', ru: 'Страница результата теста Humo: примерный балл секции и разбор по темам', uz: 'Humo test natijasi sahifasi: taxminiy bo‘lim balli va mavzular bo‘yicha tahlil' },
    title: { en: 'Take a timed test', ru: 'Пройдите тест на время', uz: 'Vaqtli test ishlang' },
    body: {
      en: 'Reading and Writing has two 32-minute modules. Math has two 35-minute modules with Desmos. You get an estimated section score as soon as you finish.',
      ru: 'В Reading and Writing два модуля по 32 минуты, в Math два модуля по 35 минут с Desmos. Примерный балл секции виден сразу после теста.',
      uz: 'Reading and Writing 32 daqiqalik ikki moduldan, Math esa Desmos bilan 35 daqiqalik ikki moduldan iborat. Taxminiy ball test tugashi bilan chiqadi.',
    },
  },
  {
    img: 'skills',
    alt: { en: 'Humo analytics page showing accuracy for each SAT skill', ru: 'Страница аналитики Humo с точностью по каждому навыку SAT', uz: 'Humo tahlil sahifasi: har bir SAT ko‘nikmasi bo‘yicha aniqlik' },
    title: { en: 'See which skills lose points', ru: 'Узнайте, какие навыки отнимают баллы', uz: 'Qaysi ko‘nikma ball olib qo‘yayotganini ko‘ring' },
    body: {
      en: 'Your answers are grouped by SAT skill, so “I am bad at math” becomes “I miss linear equations with brackets”. Wrong answers go to your mistakes notebook.',
      ru: 'Ответы сгруппированы по навыкам SAT. Вместо «я плохо знаю математику» вы видите «я ошибаюсь в линейных уравнениях». Неверные ответы попадают в тетрадь ошибок.',
      uz: 'Javoblaringiz SAT ko‘nikmalari bo‘yicha ajratiladi. «Matematikam yomon» o‘rniga «chiziqli tenglamalarda xato qilaman» degan aniq javob olasiz. Xatolar daftarga tushadi.',
    },
  },
  {
    img: 'bank',
    alt: { en: 'Humo question bank with subject, topic and difficulty filters', ru: 'Банк вопросов Humo с фильтрами по предмету, теме и сложности', uz: 'Humo savollar banki: fan, mavzu va qiyinlik filtrlari' },
    title: { en: 'Practise only those skills', ru: 'Тренируйте именно эти навыки', uz: 'Aynan shu ko‘nikmalarni mashq qiling' },
    body: {
      en: 'Choose a topic and a level from more than 5,200 questions. Check each answer when you are ready and read why it is right or wrong.',
      ru: 'Выберите тему и уровень из более чем 5\u00a0200 вопросов. Проверяйте ответ, когда готовы, и читайте, почему он верный или нет.',
      uz: '5\u00a0200 dan ortiq savoldan mavzu va darajani tanlang. Tayyor bo‘lganda javobni tekshiring va nega to‘g‘ri yoki noto‘g‘ri ekanini o‘qing.',
    },
  },
]

export function Workflow() {
  const l = useLang()
  return (
    <section id="how" className="scroll-mt-16 border-t border-line">
      <div className="page-shell py-14 sm:py-20">
        <h2 className="headline max-w-2xl">{TITLE[l]}</h2>
        <ol className="mt-10 space-y-12 sm:space-y-16">
          {STEPS.map((s, i) => (
            <li key={s.img} className={`grid items-center gap-5 lg:gap-14 ${i % 2 ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'}`}>
              <div className={i % 2 ? 'lg:order-2' : ''}>
                <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] sm:text-[34px]">
                  <span className="mb-4 grid size-11 place-items-center rounded-full bg-crimson font-sans text-[18px] font-semibold tabular-nums text-white">{i + 1}</span>
                  {s.title[l]}
                </h3>
                <p className="mt-3 max-w-[32rem] text-[16.5px] leading-relaxed text-moss">{s.body[l]}</p>
              </div>
              <div className={`relative overflow-hidden rounded-[20px] pl-5 pt-20 sm:pl-10 sm:pt-24 ${TILES[i].bg}`}>
              <Mascot pose={TILES[i].pose} className="absolute right-6 top-1 size-24 sm:right-10 sm:size-28" />
              <picture className="relative block overflow-hidden rounded-tl-[14px] bg-card shadow-[0_18px_44px_-10px_rgb(3_10_24/0.5)]">
                <source media="(max-width: 639px)" srcSet={`/landing/${s.img}-phone.webp`} width={780} height={900} />
                <img src={`/landing/${s.img}.webp`} width={1800} height={1140} alt={s.alt[l]} loading="lazy" decoding="async" className="h-auto w-full" />
              </picture>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** The same hint for 3(x − 2) = 2x + 5, the question at the top of the page. */
const HINTS = [
  ['uz', '3 ni −2 ga ham ko‘paytirdingizmi?'],
  ['ru', 'Вы умножили 3 и на −2?'],
  ['en', 'Did you multiply 3 by −2 too?'],
]

const TUTOR = {
  en: {
    sample: 'Sample hint for the question at the top of this page.',
    title: 'Stuck? Ask Humo in the language you think in.',
    items: [
      ['A hint before the answer', 'While you practise, Humo is set to give a hint first. Ask for the full solution when you want it.'],
      ['Math the Desmos way', 'In Desmos Lab, Humo shows what to type into the calculator and which point answers the question.'],
      ['SAT terms stay in English', 'Humo explains in Uzbek, Russian or English and keeps the words you will see on the real test.'],
    ],
  },
  ru: {
    sample: 'Пример подсказки к вопросу в начале страницы.',
    title: 'Застряли? Спросите Humo на языке, на котором думаете.',
    items: [
      ['Сначала подсказка, потом ответ', 'Во время практики Humo сначала даёт подсказку. Полное решение можно попросить в любой момент.'],
      ['Math с помощью Desmos', 'В Desmos Lab Humo показывает, что ввести в калькулятор и какая точка отвечает на вопрос.'],
      ['Термины SAT остаются на английском', 'Humo объясняет на русском, узбекском или английском и сохраняет слова, которые будут на настоящем тесте.'],
    ],
  },
  uz: {
    sample: 'Sahifa boshidagi savolga namunaviy ishora.',
    title: 'Qiynaldingizmi? Humo’dan o‘zingiz o‘ylaydigan tilda so‘rang.',
    items: [
      ['Avval ishora, keyin javob', 'Mashq paytida Humo avval ishora beradi. To‘liq yechimni xohlagan paytda so‘rashingiz mumkin.'],
      ['Math Desmos usulida', 'Desmos Lab’da Humo kalkulyatorga nima yozishni va qaysi nuqta javob ekanini ko‘rsatadi.'],
      ['SAT atamalari inglizcha qoladi', 'Humo o‘zbek, rus yoki ingliz tilida tushuntiradi va haqiqiy testda uchraydigan so‘zlarni o‘zgartirmaydi.'],
    ],
  },
}

export function Tutor() {
  const t = TUTOR[useLang()]
  return (
    <section className="bg-[#12353b] text-white">
      <div className="page-shell grid items-center gap-8 py-14 sm:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <h2 className="headline">{t.title}</h2>
          {/* one hint in the three languages Humo speaks */}
          <div className="mt-7 flex items-end gap-3">
            <Mascot pose="explain" className="size-28 shrink-0 sm:size-36" />
            <ul className="space-y-2 text-[14.5px] leading-snug text-pine">
              {HINTS.map(([lang, text]) => (
                <li key={lang} lang={lang} className="w-fit rounded-[14px] rounded-bl-[4px] bg-card px-3.5 py-2.5">
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-[13px] text-white/75">{t.sample}</p>
        </div>
        <dl className="divide-y divide-white/20 border-y border-white/20">
          {t.items.map(([h, b]) => (
            <div key={h} className="py-5">
              <dt className="text-[17px] font-semibold">{h}</dt>
              <dd className="mt-1 max-w-[38rem] text-[15.5px] leading-relaxed text-white/80">{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

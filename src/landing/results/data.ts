/**
 * Student results shown on the homepage.
 *
 * Only add a student who has agreed to be shown, and only with facts you can prove:
 * - `total`, `rw`, `math` and `date` must match the student's score report.
 * - `report` is a copy with the grade, record locator and QR code removed. Never put the
 *   original report in this repository: it is public.
 *   Without a report the page says that the report is not published.
 * - `date` is left out until it is confirmed.
 * - `line` is Humo speaking about the result. It must be provable from the report or the scores.
 * - `quote` must be the student's own words. Do not write one for them.
 * - `tags` are the parts of Humo the student used. Leave them out if the student has not told us.
 */
import type { Lang } from '../i18n'

export type StudentResult = {
  id: string
  name: string
  total: number
  rw: number
  math: number
  /** year, month (1-12), day on the score report */
  date?: [number, number, number]
  report?: { src: string; width: number; height: number }
  line?: Record<Lang, string>
  tags?: Record<Lang, string[]>
  quote?: Partial<Record<Lang, string>> & { original: string }
}

const report = (id: string, width: number, height: number) => ({ src: `/results/${id}.webp`, width, height })

/** Any order: the page sorts by score. The top student is open first. */
export const RESULTS: StudentResult[] = [
  { id: 'sherbek', name: 'Sherbek Abdugafurov', total: 1530, rw: 730, math: 800, date: [2026, 12, 5], report: report('sherbek', 1200, 830), line: { en: 'A perfect 800 in Math, and the top band in all eight skill areas.', ru: 'Максимальные 800 по Math и высший уровень во всех восьми областях навыков.', uz: 'Math’dan eng yuqori 800 ball va sakkizta ko‘nikma sohasining hammasida eng yuqori daraja.' }, tags: { en: ['Desmos AI', 'Practice tests'], ru: ['Desmos AI', 'Пробные тесты'], uz: ['Desmos AI', 'Practice testlar'] } },
  { id: 'mubina', name: 'Mubina Abduyusupova', total: 1500, rw: 700, math: 800, date: [2026, 12, 5], report: report('mubina', 912, 638), line: { en: 'A perfect 800 in Math.', ru: 'Максимальные 800 по Math.', uz: 'Math’dan eng yuqori 800 ball.' } },
  { id: 'akmal', name: 'Akmal Sobirov', total: 1480, rw: 700, math: 780, date: [2026, 12, 5], report: report('akmal', 916, 638), line: { en: '780 in Math, with the top band in every Math area.', ru: '780 по Math и высший уровень во всех её областях.', uz: 'Math’dan 780 va uning barcha sohalarida eng yuqori daraja.' } },
  { id: 'umar', name: 'Umar Shoyoqubov', total: 1470, rw: 710, math: 760, date: [2026, 3, 14], report: report('umar', 630, 435), line: { en: 'Above 700 in both sections.', ru: 'Больше 700 в обеих секциях.', uz: 'Ikkala bo‘limda ham 700 dan yuqori.' }, tags: { en: ['Desmos AI', 'Desmos lessons'], ru: ['Desmos AI', 'Уроки Desmos'], uz: ['Desmos AI', 'Desmos darslari'] } },
  { id: 'asliddin', name: 'Asliddin Shamsiddinov', total: 1450, rw: 700, math: 750, date: [2026, 12, 5], report: report('asliddin', 912, 636), line: { en: '700 or more in both sections.', ru: 'Не меньше 700 в обеих секциях.', uz: 'Ikkala bo‘limda ham kamida 700.' } },
  { id: 'zilola', name: 'Zilola Shayxova', total: 1420, rw: 630, math: 790, date: [2026, 10, 3], report: report('zilola', 1200, 830), line: { en: '790 in Math. Ten points from perfect.', ru: '790 по Math. Десять баллов до максимума.', uz: 'Math’dan 790. Eng yuqori ballga 10 ball qolgan.' }, tags: { en: ['Desmos lessons', 'Desmos Lab'], ru: ['Уроки Desmos', 'Desmos Lab'], uz: ['Desmos darslari', 'Desmos Lab'] } },
  { id: 'shehruz', name: 'Shehruz Islomov', total: 1420, rw: 630, math: 790, date: [2026, 9, 12], report: report('shehruz', 1200, 830), line: { en: '790 in Math, with the top band in every Math area.', ru: '790 по Math и высший уровень во всех её областях.', uz: 'Math’dan 790 va uning barcha sohalarida eng yuqori daraja.' } },
  { id: 'azizbek', name: 'Azizbek Gayratov', total: 1500, rw: 710, math: 790, date: [2025, 11, 8], line: { en: '790 in Math, and above 700 in Reading and Writing.', ru: '790 по Math и больше 700 по Reading and Writing.', uz: 'Math’dan 790, Reading and Writing’dan esa 700 dan yuqori.' }, tags: { en: ['Practice tests', 'Mistake notebook'], ru: ['Пробные тесты', 'Тетрадь ошибок'], uz: ['Practice testlar', 'Xatolar daftari'] } },
  { id: 'baxtiyor', name: 'Baxtiyor Boybutayev', total: 1360, rw: 610, math: 750, date: [2026, 8, 22], line: { en: '750 in Math.', ru: '750 по Math.', uz: 'Math’dan 750.' }, tags: { en: ['Ask Humo', 'Vocabulary'], ru: ['Спросить Humo', 'Словарь'], uz: ['Humodan so‘rash', 'Lug‘at'] } },
  { id: 'ulugbek', name: 'Ulugbek Norboboyev', total: 1350, rw: 650, math: 700, date: [2026, 3, 14], line: { en: '700 in Math and 650 in Reading and Writing.', ru: '700 по Math и 650 по Reading and Writing.', uz: 'Math’dan 700, Reading and Writing’dan 650.' }, tags: { en: ['Study plan', 'Blitz'], ru: ['План обучения', 'Blitz'], uz: ['O‘quv reja', 'Blitz'] } },
  { id: 'elyorbek', name: 'Elyorbek G‘aniyev', total: 1290, rw: 650, math: 640, date: [2026, 5, 2], line: { en: 'An even score: 650 and 640.', ru: 'Ровный результат: 650 и 640.', uz: 'Ikkala bo‘limda deyarli teng: 650 va 640.' }, tags: { en: ['Analytics', 'Question bank'], ru: ['Аналитика', 'Банк вопросов'], uz: ['Analitika', 'Savollar banki'] } },
  // The old page said November 8, 2026, which was a Sunday. Add the date once it is confirmed.
  { id: 'bunyodbek', name: 'Bunyodbek Sobirov', total: 1220, rw: 620, math: 600, line: { en: '600 or more in both sections.', ru: 'Не меньше 600 в обеих секциях.', uz: 'Ikkala bo‘limda ham kamida 600.' }, tags: { en: ['Practice tests', 'Pacing'], ru: ['Пробные тесты', 'Темп'], uz: ['Practice testlar', 'Tempo'] } },
]

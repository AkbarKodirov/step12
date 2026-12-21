/**
 * Student results shown on the homepage.
 *
 * Only add a student who has agreed to be shown, and only with facts you can prove:
 * - `total`, `rw`, `math` and `date` must match the student's score report.
 * - `report` is a copy with the grade, record locator and QR code removed. Never put the
 *   original report in this repository: it is public.
 *   Without a report the student is listed separately, and the page says no report is shown.
 * - `date` is left out until it is confirmed.
 * - `start` needs an earlier official report. Without one, leave it out and no improvement is shown.
 * - `line` is Humo speaking about the result. It must be provable from the report.
 * - `quote` must be the student's own words. Do not write one for them.
 * - `portrait` needs the student's permission.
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
  portrait?: { src: string; width: number; height: number }
  quote?: Partial<Record<Lang, string>> & { original: string }
  start?: { total: number; date: [number, number, number] }
}

const report = (id: string, width: number, height: number) => ({ src: `/results/${id}.webp`, width, height })

/** Highest score first. The first student is featured and needs a report. */
export const RESULTS: StudentResult[] = [
  { id: 'sherbek', name: 'Sherbek Abdugafurov', total: 1530, rw: 730, math: 800, date: [2026, 12, 5], report: report('sherbek', 1200, 830), line: { en: 'A perfect 800 in Math, and the top band in all eight skill areas.', ru: 'Максимальные 800 по Math и высший уровень во всех восьми областях навыков.', uz: 'Math’dan eng yuqori 800 ball va sakkizta ko‘nikma sohasining hammasida eng yuqori daraja.' } },
  { id: 'mubina', name: 'Mubina Abduyusupova', total: 1500, rw: 700, math: 800, date: [2026, 12, 5], report: report('mubina', 912, 638), line: { en: 'A perfect 800 in Math.', ru: 'Максимальные 800 по Math.', uz: 'Math’dan eng yuqori 800 ball.' } },
  { id: 'akmal', name: 'Akmal Sobirov', total: 1480, rw: 700, math: 780, date: [2026, 12, 5], report: report('akmal', 916, 638), line: { en: '780 in Math, with the top band in every Math area.', ru: '780 по Math и высший уровень во всех её областях.', uz: 'Math’dan 780 va uning barcha sohalarida eng yuqori daraja.' } },
  { id: 'umar', name: 'Umar Shoyoqubov', total: 1470, rw: 710, math: 760, date: [2026, 3, 14], report: report('umar', 630, 435), line: { en: 'Above 700 in both sections.', ru: 'Больше 700 в обеих секциях.', uz: 'Ikkala bo‘limda ham 700 dan yuqori.' } },
  { id: 'asliddin', name: 'Asliddin Shamsiddinov', total: 1450, rw: 700, math: 750, date: [2026, 12, 5], report: report('asliddin', 912, 636), line: { en: '700 or more in both sections.', ru: 'Не меньше 700 в обеих секциях.', uz: 'Ikkala bo‘limda ham kamida 700.' } },
  { id: 'zilola', name: 'Zilola Shayxova', total: 1420, rw: 630, math: 790, date: [2026, 10, 3], report: report('zilola', 1200, 830), line: { en: '790 in Math. Ten points from perfect.', ru: '790 по Math. Десять баллов до максимума.', uz: 'Math’dan 790. Eng yuqori ballga 10 ball qolgan.' } },
  { id: 'shehruz', name: 'Shehruz Islomov', total: 1420, rw: 630, math: 790, date: [2026, 9, 12], report: report('shehruz', 1200, 830), line: { en: '790 in Math, with the top band in every Math area.', ru: '790 по Math и высший уровень во всех её областях.', uz: 'Math’dan 790 va uning barcha sohalarida eng yuqori daraja.' } },
  { id: 'azizbek', name: 'Azizbek Gayratov', total: 1500, rw: 710, math: 790, date: [2025, 11, 8] },
  { id: 'baxtiyor', name: 'Baxtiyor Boybutayev', total: 1360, rw: 610, math: 750, date: [2026, 8, 22] },
  { id: 'ulugbek', name: 'Ulugbek Norboboyev', total: 1350, rw: 650, math: 700, date: [2026, 3, 14] },
  { id: 'elyorbek', name: 'Elyorbek G‘aniyev', total: 1290, rw: 650, math: 640, date: [2026, 5, 2] },
  // The old page said November 8, 2026, which was a Sunday. Add the date once it is confirmed.
  { id: 'bunyodbek', name: 'Bunyodbek Sobirov', total: 1220, rw: 620, math: 600 },
]

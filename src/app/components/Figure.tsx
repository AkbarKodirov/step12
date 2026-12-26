import type { TestQuestion } from '../store'

/** Where a question's graph or table goes: with the text, as on the real exam, or above the question when there is no text. */
export function figureOf(q: TestQuestion): { passage?: string; question?: string } {
  const src = q.passageImage || q.image
  // Some texts already carry their figure.
  if (!src || q.passage?.includes(src)) return {}
  return q.passage || q.passageImage ? { passage: src } : { question: src }
}

export function Figure({ src }: { src: string }) {
  return <img src={src} alt="Figure for this question" className="mb-4 max-h-[420px] w-full rounded-lg border border-line bg-white object-contain" />
}

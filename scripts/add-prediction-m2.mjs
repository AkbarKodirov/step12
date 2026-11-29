// Adds the "prediction questions, module 2" math set (scripts/cache/prediction-m2.json) to the
// Question Bank. Owner-requested import. Questions already in the bank (entries with "dup") are skipped.
// Usage: node scripts/add-prediction-m2.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_TOPICS, coarseOf } from '../shared/topics.js'
import { block, inlineHtml, inlinePlain } from './hardbook-markup.mjs'
import { splitExplanations } from './split-explanations.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const BANK = join(ROOT, 'public', 'bank', 'bank.json')
const bank = JSON.parse(readFileSync(BANK, 'utf8'))
const items = JSON.parse(readFileSync(join(ROOT, 'scripts', 'cache', 'prediction-m2.json'), 'utf8'))
const have = new Set(bank.map((q) => q.id))

let added = 0
for (const g of items) {
  if (g.dup) continue
  const id = `pred2-${String(g.n).padStart(2, '0')}`
  if (have.has(id)) continue
  const t = ALL_TOPICS.find((x) => x.name === g.topic)
  if (!t) throw new Error(`unknown topic ${g.topic}`)
  const stem = block(g.stem)
  const mc = !!g.options
  const q = {
    id,
    set: 'humo',
    setName: 'Humo AI collection',
    section: t.section,
    domain: t.domain,
    skill: coarseOf(t.name, t.domain),
    difficulty: g.difficulty,
    passage: null,
    passageImage: null,
    image: g.image || null,
    question: stem.plain,
    questionHtml: stem.html,
    format: mc ? 'mc' : 'sa',
    options: mc ? g.options.map(inlinePlain) : [],
    correct: mc ? g.correct : null,
    answer: mc ? null : g.answer,
    topic: t.name,
    explanation: g.explanation,
  }
  if (mc) q.optionsHtml = g.optionsHtmlOverride || g.options.map(inlineHtml)
  bank.push(q)
  added++
}
writeFileSync(BANK, JSON.stringify(bank))
console.log(`added ${added}, bank now ${bank.length}`)
splitExplanations()

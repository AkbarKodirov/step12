// Adds the real questions of the December 2026 exam papers (Versions 1-4) to the Question Bank.
// Owner-requested import. Questions that are filled in from the bank (bankId), and questions already in
// the bank or already added from another version (several versions share modules), are skipped.
// Needs: scripts/papers/dsat26-12-v{1..4}-{rw,math}.txt, public/tests/<same ids>.json (run build-paper.mjs first),
// scripts/cache/dec26-headers.json (difficulty and skill label printed in the source PDFs).
// Usage: node scripts/add-december-papers.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_TOPICS, coarseOf } from '../shared/topics.js'
import { inlinePlain } from './hardbook-markup.mjs'
import { toMarkup } from './mathify-lib.mjs'
import { splitExplanations } from './split-explanations.mjs'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const BANK = join(ROOT, 'public', 'bank', 'bank.json')
const bank = JSON.parse(readFileSync(BANK, 'utf8'))
const HDR = JSON.parse(readFileSync(join(ROOT, 'scripts', 'cache', 'dec26-headers.json'), 'utf8'))
const KEY = { 1: 'A', 2: 'B', 3: 'C', 4: 'US' }
const strip = (s) => s.replace(/<[^>]*>/g, '')
const plainText = (s) => strip(s).replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()
const mathPlain = (s) => inlinePlain(toMarkup(strip(s)))
const have = new Set(bank.map((q) => plainText((q.passage || '') + ' ' + q.question + ' ' + (q.options || []).join(' '))))
const topic = (name) => {
  const t = ALL_TOPICS.find((x) => x.name === name)
  if (!t) throw new Error('unknown topic ' + name)
  return t
}

function parse(text) {
  const modules = []
  let q = null
  for (const line of text.split('\n')) {
    let m
    if (/^=M\d/.test(line)) modules.push([])
    else if ((m = line.match(/^#(\d+)/))) { q = { n: +m[1], blocks: [], q: [], options: [], image: null, key: '' }; modules[modules.length - 1].push(q) }
    else if (!q) continue
    else if ((m = line.match(/^L:\s?(.*)$/))) q.blocks.push({ l: m[1] })
    else if ((m = line.match(/^P:\s?(.*)$/))) q.blocks.push({ p: m[1] })
    else if ((m = line.match(/^T:\s?(.*)$/))) q.blocks.push({ t: m[1] })
    else if ((m = line.match(/^I:\s?(.*)$/))) q.image = m[1].trim()
    else if ((m = line.match(/^Q:\s?(.*)$/))) q.q.push(m[1])
    else if ((m = line.match(/^[A-D]\)\s?(.*)$/))) q.options.push(m[1])
    else if ((m = line.match(/^K:\s?(.*)$/))) q.key = m[1].trim()
  }
  return modules
}

const RW_BY_LABEL = [['w', 'Words in Context'], ['te', 'Text Structure and Purpose'], ['cr', 'Cross-Text Connections'], ['ce', 'Central Ideas and Details'], ['co', 'Command of Evidence'], ['qu', 'Command of Evidence'], ['in', 'Inferences'], ['b', 'Boundaries'], ['f', 'Form, Structure, and Sense'], ['tr', 'Transitions'], ['r', 'Rhetorical Synthesis']]
function rwTopic(stem, opts, passage, label) {
  const lb = (label || '').replace(/[….]+$/, '').toLowerCase().trim()
  const hit = lb && RW_BY_LABEL.find(([p]) => lb.startsWith(p))
  if (hit && !(/conventions of standard english/i.test(stem) && !/^(Boundaries|Form)/.test(hit[1]))) return hit[1]
  return rwGuess(stem, opts, passage)
}
function rwGuess(stem, opts, passage) {
  const s = stem.toLowerCase()
  if (/most logical transition/.test(s)) return 'Transitions'
  if (/most logical and precise|as used in the text/.test(s)) return 'Words in Context'
  if (/conventions of standard english/.test(s)) {
    const norm = (o) => o.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
    return new Set(opts.map(norm)).size === 1 ? 'Boundaries' : 'Form, Structure, and Sense'
  }
  if (/student wants|notes|following notes/.test(s) || /took the following notes/.test(passage.toLowerCase())) return 'Rhetorical Synthesis'
  if (/based on the texts|text 1|text 2/.test(s)) return 'Cross-Text Connections'
  if (/function of the underlined|main purpose|overall structure|best describes the function|describes the function/.test(s)) return 'Text Structure and Purpose'
  if (/main idea|best states|makes which point|according to the text|central|best describes the main|summar/.test(s)) return 'Central Ideas and Details'
  if (/data from the (graph|table)|most effectively uses data|quotation|supports? the|support the|most directly|would most directly|weaken|strengthen/.test(s)) return 'Command of Evidence'
  if (/most logically completes/.test(s)) return 'Inferences'
  return 'Inferences'
}

function mathTopic(skill, text) {
  const sk = (skill || '').replace(/[….]+$/, '').toLowerCase().trim()
  const t = text.toLowerCase()
  const two = /\by\b/.test(t) && /\bx\b/.test(t)
  const tri = /triangle|angle|parallel|segment|line k|line s/.test(t)
  if (sk.startsWith('linear eq')) return two ? 'Linear equations in two variables' : 'Linear equations in one variable'
  if (sk.startsWith('linear fun')) return 'Linear functions'
  if (sk.startsWith('linear ineq')) return 'Linear inequalities in one or two variables'
  if (sk.startsWith('syst')) return 'Systems of two linear equations in two variables'
  if (sk.startsWith('nonlinear eq')) return 'Nonlinear equations in one variable and systems of equations in two variables'
  if (sk.startsWith('nonlinear fun')) return 'Nonlinear functions'
  if (sk.startsWith('nonlinear')) return /f\(|g\(|h\(|function|\^\{?x|\^x/.test(t) ? 'Nonlinear functions' : 'Nonlinear equations in one variable and systems of equations in two variables'
  if (sk.startsWith('equiv')) return 'Equivalent expressions'
  if (sk.startsWith('ra')) return 'Ratios, rates, proportional relationships, and units'
  if (sk.startsWith('pe')) return 'Percentages'
  if (sk.startsWith('one')) return 'One-variable data: Distributions and measures of center and spread'
  if (sk.startsWith('two')) return 'Two-variable data: Models and scatterplots'
  if (sk.startsWith('pr')) return 'Probability and conditional probability'
  if (sk.startsWith('sam') || sk.startsWith('inf')) return 'Inference from sample statistics and margin of error'
  if (sk.startsWith('eval')) return 'Evaluating statistical claims: Observational studies and experiments'
  if (sk.startsWith('area')) return 'Area and volume'
  if (sk.startsWith('lines')) return 'Lines, angles, and triangles'
  if (sk.startsWith('right')) return 'Right triangles and trigonometry'
  if (sk.startsWith('cir')) return 'Circles'
  if (sk.startsWith('r')) return 'Right triangles and trigonometry'
  if (sk.startsWith('c')) return 'Circles'
  if (sk.startsWith('a')) return 'Area and volume'
  if (sk === 'l' || sk === '') return tri ? 'Lines, angles, and triangles' : 'Linear functions'
  throw new Error('skill? ' + skill)
}

let added = 0, dup = 0
const seen = new Set()
for (const v of [1, 2, 3, 4]) {
  for (const sec of ['rw', 'math']) {
    const id = `dsat26-12-v${v}-${sec}`
    const mods = parse(readFileSync(join(ROOT, 'scripts', 'papers', id + '.txt'), 'utf8'))
    const test = JSON.parse(readFileSync(join(ROOT, 'public', 'tests', id + '.json'), 'utf8'))
    mods.forEach((qs, mi) => {
      const real = test.modules[mi].questions.filter((x) => !x.bankId)
      if (real.length !== qs.length) throw new Error(`${id} M${mi + 1}: ${real.length} vs ${qs.length}`)
      qs.forEach((src, qi) => {
        const tq = real[qi]
        const h = HDR[`${KEY[v]}|${sec}|${mi + 1}|${src.n}`] || []
        const diff = [...h].reverse().find((x) => /^(Easy|Medium|Hard)$/.test(x)) || 'Medium'
        const mc = src.options.length > 0
        const rw = sec === 'rw'
        const passageRaw = src.blocks.map((b) => b.p ?? b.l ?? b.t ?? '').join(' ')
        const stemRaw = src.q.join(' ')
        const tp = rw ? rwTopic(stemRaw, src.options, passageRaw, h[0]) : mathTopic(h[0], [...src.blocks.map((b) => b.p ?? ''), ...src.q, ...src.options].join(' '))
        const t = topic(tp)
        const optPlain = rw ? src.options.map(strip) : src.options.map(mathPlain)
        const question = rw ? strip(stemRaw) : [...src.blocks.filter((b) => b.p).map((b) => mathPlain(b.p)), ...src.q.map(mathPlain)].join('\n')
        const key = plainText((rw ? tq.passage || '' : '') + ' ' + question + ' ' + optPlain.join(' '))
        if (have.has(key) || seen.has(key)) { dup++; return }
        seen.add(key)
        const e = {
          id: `dec26-v${v}-${rw ? 'rw' : 'm'}${mi + 1}-${String(src.n).padStart(2, '0')}`,
          set: 'humo',
          setName: 'Humo AI collection',
          section: t.section,
          domain: t.domain,
          skill: coarseOf(t.name, t.domain),
          difficulty: diff,
          passage: rw ? tq.passage || null : null,
          passageImage: null,
          image: tq.image || null,
          question,
          ...(!rw ? { questionHtml: tq.question } : {}),
          format: mc ? 'mc' : 'sa',
          options: mc ? optPlain : [],
          correct: mc ? tq.correct : null,
          answer: mc ? null : tq.answer,
          topic: t.name,
          explanation: mc ? `The correct answer is ${'ABCD'[tq.correct]}.` : `The correct answer is ${String(tq.answer).split('|')[0].trim()}.`,
        }
        if (!rw && mc) e.optionsHtml = tq.options
        bank.push(e)
        added++
      })
    })
  }
}
writeFileSync(BANK, JSON.stringify(bank))
console.log(`added ${added}, skipped ${dup} duplicates, bank now ${bank.length}`)
splitExplanations()

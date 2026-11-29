// Builds the Humo AI styled "Pro Test 1" PDFs (questions, and answers with explanations).
// Usage: node scripts/make-protest1-pdf.mjs <outDir>   (needs playwright + Chromium)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { block, inlineHtml } from './hardbook-markup.mjs'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const out = process.argv[2] || '.'
mkdirSync(out, { recursive: true })
const items = JSON.parse(readFileSync(join(ROOT, 'scripts/cache/protest1.json'), 'utf8'))
const font = (w) => `url("file://${ROOT}/brand/fonts/Onest-${w}.ttf")`
const wordmark = readFileSync(join(ROOT, 'brand/logo/svg/humo-ai-horizontal-on-dark.svg'), 'utf8')
const mark = readFileSync(join(ROOT, 'brand/logo/svg/humo-mark-red.svg'), 'utf8')
const L = 'ABCD'
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

const CSS = `
@font-face{font-family:Onest;font-weight:400;src:${font(400)}}@font-face{font-family:Onest;font-weight:500;src:${font(500)}}
@font-face{font-family:Onest;font-weight:600;src:${font(600)}}@font-face{font-family:Onest;font-weight:700;src:${font(700)}}
@font-face{font-family:Onest;font-weight:800;src:${font(800)}}
@page{size:A4;margin:0}
*{box-sizing:border-box}html,body{margin:0}body{font-family:Onest,sans-serif;color:#0b1d36;font-size:10.5pt}
.cover{height:297mm;width:210mm;background:linear-gradient(160deg,#0b2a52,#061a35);color:#fff;position:relative;overflow:hidden;padding:18mm 16mm}
.cover .wm{width:42mm}.cover .wm svg{width:100%;height:auto;display:block}
.cover .bird{position:absolute;right:-18mm;top:40mm;width:130mm;opacity:.95}.cover .bird svg{width:100%;height:auto}
.cover .eyebrow{position:absolute;left:16mm;top:166mm;font-size:7pt;letter-spacing:.3em;color:#ff7d9d;font-weight:700}
.cover h1{position:absolute;left:16mm;top:173mm;margin:0;font-size:30pt;line-height:1.15;font-weight:800;letter-spacing:-.01em}
.cover h1 span{color:#ff7d9d}
.cover .sub{position:absolute;left:16mm;top:208mm;font-size:8.5pt;color:#b8c4d6;width:110mm}
.cover .stats{position:absolute;left:16mm;top:236mm;display:flex;gap:10mm}.cover .stats div{border-top:1px solid #3a5278;padding-top:2mm;min-width:22mm}
.cover .stats b{display:block;font-size:14pt}.cover .stats i{font-style:normal;font-size:6.5pt;color:#9fb0c8}
.cover .tag{position:absolute;right:16mm;bottom:12mm;font-size:6.5pt;color:#ff7d9d;font-weight:700}
.pg{position:relative}
.hd{display:flex;align-items:baseline;gap:3mm;border-bottom:1.5px solid #0b1d36;padding-bottom:3mm;margin-bottom:6mm}
.hd h2{margin:0;font-size:20pt;font-weight:800}.hd span{font-size:8.5pt;color:#56657a}
.card{border:1px solid #e3e7ee;border-radius:3.5mm;padding:4.5mm 5mm;margin:0 0 5mm;break-inside:avoid;background:#fff}
.meta{display:flex;align-items:center;gap:2.5mm;font-size:7pt;color:#56657a;margin-bottom:3mm}
.num{background:#0b1d36;color:#fff;border-radius:99px;min-width:5mm;height:5mm;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:7pt;padding:0 1.5mm}
.diff{margin-left:auto;border-radius:99px;padding:.6mm 2.6mm;font-weight:600;font-size:6.8pt}
.Easy{background:#e1f4e8;color:#1c7a45}.Medium{background:#fdf0cf;color:#9a6a05}.Hard{background:#fde3e8;color:#b0173f}
.q p{margin:0 0 2.5mm;line-height:1.5;font-weight:500}.q .eq{text-align:center;margin:3mm 0;font-weight:500}
.q table{border-collapse:collapse;margin:2.5mm auto;font-size:9.5pt}.q th,.q td{border:1px solid #cfd6e1;padding:1.2mm 3mm;text-align:center}.q th{background:#f6f7fb}
.fig{text-align:center;margin:2mm 0 3mm}.fig img{max-height:48mm;max-width:100%}
.opt{display:flex;align-items:center;gap:3mm;border:1px solid #e3e7ee;border-radius:2.5mm;padding:2.2mm 3mm;margin-top:2mm;font-weight:500}
.opt .l{width:5mm;height:5mm;border-radius:99px;background:#eef1f6;color:#56657a;font-size:6.8pt;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex:none}
.opt.ok{background:#e4f5ea;border-color:#5cb37d}.opt.ok .l{background:#2f9a5b;color:#fff}.opt.ok:after{content:"✓";margin-left:auto;color:#2f9a5b;font-weight:700}
.box{margin-top:3mm;border:1px dashed #b7c1d1;border-radius:2.5mm;padding:2.6mm 3mm;color:#8896ab;font-size:8pt}
.ans{margin-top:3.5mm;font-size:7pt;letter-spacing:.14em;font-weight:700;color:#bb0937}.ans b{font-size:10.5pt;letter-spacing:0;color:#0b1d36;margin-left:1mm}
.ex h6{margin:3mm 0 1mm;font-size:6.5pt;letter-spacing:.16em;color:#56657a;font-weight:700}.ex p{margin:0;font-size:8.6pt;line-height:1.55;color:#2b3b52}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .12em;font-size:.9em;line-height:1.25}
.fr>span:last-child{border-top:1px solid currentColor;padding-top:.08em}.fr>span{padding:0 .15em}
.rad{display:inline-block;position:relative;border-top:.07em solid currentColor;padding:.1em .12em 0 .62em;margin:0 .04em 0 .06em;line-height:1.1}
.rad::before{content:'';position:absolute;left:0;top:-.07em;bottom:.02em;width:.62em;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 20' preserveAspectRatio='none'%3E%3Cpath d='M0 12.3 L2.9 10.7 L5.7 17.2 L11.1 0 L12 0 L12 1.3 L11.9 1.3 L6.3 20 L5.1 20 L2.3 12.6 L0.5 13.4 Z'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat}
.rq{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.ri{font-size:.62em;margin-right:-.62em;vertical-align:1.25em;position:relative;z-index:1}

`

function card(g, withAnswer) {
  const note = g.stem.filter((l) => l.startsWith('Note:'))
  const st = block(g.stem.filter((l) => !l.startsWith('Note:')))
  const mc = !!g.options
  const fig = g.image ? `<div class="fig"><img src="file://${ROOT}/public${g.image}"></div>` : ''
  let body = `<div class="q">${st.html}${fig}${note.length ? `<p style="text-align:center;font-size:8.5pt;color:#56657a">${note[0]}</p>` : ''}</div>`
  if (mc) body += g.options.map((o, i) => `<div class="opt${withAnswer && i === g.correct ? ' ok' : ''}"><span class="l">${L[i]}</span><span>${inlineHtml(o)}</span></div>`).join('')
  else if (!withAnswer) body += `<div class="box">Student-produced response — write your answer here</div>`
  if (withAnswer) {
    const a = mc ? L[g.correct] : inlineHtml(g.answer.replace(/^(-?\d+)\/(\d+)$/, (m, p, q) => `${p}/${q}`))
    const shown = mc ? a : esc(g.answer).replace(/^-/, '−')
    body += `<div class="ans">ANSWER <b>${shown}</b></div><div class="ex"><h6>EXPLANATION</h6><p>${esc(g.explanation)}</p></div>`
  }
  return `<div class="card"><div class="meta"><span class="num">${g.n}</span><span>Math · ${esc(g.topic.replace(/ and systems of equations in two variables/, ''))}</span><span class="diff ${g.difficulty}">${g.difficulty}</span></div>${body}</div>`
}

function html(kind, part) {
  const ans = kind === 'answers'
  const title = ans ? 'answers' : 'questions'
  const cover = `<section class="cover"><div class="wm">${wordmark}</div><div class="bird">${mark}</div>
<div class="eyebrow">${ans ? 'ANSWERS &amp; EXPLANATIONS' : 'QUESTIONS'}</div>
<h1>Pro Test 1<br><span>${ans ? 'answers' : 'questions'}</span> · SAT Math</h1>
<div class="sub">Digital SAT Math practice set collected by Mr. Yokubjon Isaqjonov, restyled by Humo AI.</div>
<div class="stats"><div><b>22</b><i>questions</i></div><div><b>Math</b><i>section</i></div></div><div class="tag">Humo AI</div></section>`
  const body = `<div class="pg"><div class="hd"><h2>Math</h2><span>22 questions</span></div>${items.map((g) => card(g, ans)).join('')}</div>`
  return `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${part === 'cover' ? cover : body}`
}

const foot = `<div style="width:100%;font-family:Onest,Arial;font-size:6.5pt;color:#8896ab;padding:0 14mm;display:flex;justify-content:space-between"><span>Humo AI · Digital SAT prep</span><span>Pro Test 1 · QKIND &nbsp; <span class="pageNumber"></span></span></div>`
const browser = await chromium.launch()
for (const [kind, name] of [['questions', 'Humo-AI-Pro-Test-1-Questions.pdf'], ['answers', 'Humo-AI-Pro-Test-1-Answers.pdf']]) {
  const parts = []
  for (const part of ['cover', 'body']) {
    const f = join(out, `${kind}-${part}.html`)
    writeFileSync(f, html(kind, part))
    const page = await browser.newPage()
    await page.goto('file://' + f)
    const pdf = join(out, `${kind}-${part}.pdf`)
    if (part === 'cover') await page.pdf({ path: pdf, width: '210mm', height: '297mm', printBackground: true })
    else await page.pdf({ path: pdf, format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: foot.replace('QKIND', kind) })
    parts.push(pdf)
    await page.close()
  }
  execFileSync('pdfunite', [...parts, join(out, name)])
}
await browser.close()

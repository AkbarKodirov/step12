// Draws the figures for the "December prediction" math set as SVG files in public/qimg/dec-NN.svg.
// Usage: node scripts/make-december-figs.mjs
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const OUT = join(dirname(dirname(fileURLToPath(import.meta.url))), 'public', 'qimg')
const INK = '#0b1d36'
const head = (w, h, fs = 14) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="Onest, Arial, sans-serif" font-size="${fs}" fill="${INK}">\n`
const line = (x1, y1, x2, y2, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" ${o.includes('stroke-width') ? '' : 'stroke-width="1.6"'} ${o}/>`
const t = (x, y, s, o = '') => `<text x="${x}" y="${y}" font-style="italic" ${o}>${s}</text>`
const dot = (x, y, r = 3.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`
const ra = (x, y, dx1, dy1, dx2, dy2, k = 9) => `<path d="M${x + dx1 * k} ${y + dy1 * k} L${x + (dx1 + dx2) * k} ${y + (dy1 + dy2) * k} L${x + dx2 * k} ${y + dy2 * k}" fill="none" stroke="${INK}" stroke-width="1.2"/>`
const save = (n, body, w, h, fs) => writeFileSync(join(OUT, `dec-${String(n).padStart(2, '0')}.svg`), head(w, h, fs) + body.join('\n') + '\n</svg>\n')

// 1: isosceles triangle ABC with DE parallel to AC
{
  const s = 3.4, ox = 30, oy = 262
  const X = (x) => ox + x * s, Y = (y) => oy - y * s
  const H = 40.5 * Math.sqrt(3), oy0 = H - 27 * Math.sqrt(3)
  const xd = 40.5 * (1 - oy0 / H) // distance from the axis to D and E at the height of O
  save(1, [
    line(X(0), Y(0), X(81), Y(0)), line(X(0), Y(0), X(40.5), Y(H)), line(X(81), Y(0), X(40.5), Y(H)),
    line(X(40.5 - xd), Y(oy0), X(40.5 + xd), Y(oy0)), line(X(40.5), Y(H), X(40.5), Y(0)), line(X(0), Y(0), X(40.5), Y(oy0)),
    dot(X(40.5), Y(oy0), 2.6),
    t(X(40.5) - 5, Y(H) - 8, 'B'), t(X(0) - 18, Y(0) + 4, 'A'), t(X(81) + 8, Y(0) + 4, 'C'), t(X(40.5) - 4, Y(0) + 17, 'F'),
    t(X(40.5 - xd) - 16, Y(oy0) + 4, 'D'), t(X(40.5 + xd) + 6, Y(oy0) + 4, 'E'), t(X(40.5) + 5, Y(oy0) - 6, 'O'),
    `<text x="${X(7)}" y="${Y(2.2)}" font-size="12">30°</text>`,
  ], 330, 280)
}
// 2: right triangle, hypotenuse 28
save(2, [
  line(60, 30, 60, 190), line(60, 190, 260, 190), line(60, 30, 260, 190),
  ra(60, 190, 0, -1, 1, 0, 11), t(52, 22, 'A'), t(46, 206, 'B'), t(266, 196, 'C'), `<text x="172" y="96" font-size="15">28</text>`,
], 310, 215)
// 4: two triangles
save(4, [
  line(40, 60, 130, 60), line(40, 60, 85, 140), line(130, 60, 85, 140),
  `<text x="64" y="50" font-style="italic">A</text><text x="130" y="50" font-style="italic">B</text><text x="78" y="160" font-style="italic">C</text>`,
  `<path d="M58 60 A18 18 0 0 1 49 76" fill="none" stroke="${INK}" stroke-width="1.2"/><text x="58" y="78" font-size="11">60°</text>`, t(30, 106, 'd'),
  line(220, 30, 380, 30), line(220, 30, 300, 168), line(380, 30, 300, 168),
  t(212, 24, 'X'), t(382, 24, 'Y'), t(296, 188, 'Z'),
], 420, 200)
// 17: scatter plot with line of best fit (x 0-10, y 0-110)
{
  const gx = (x) => 60 + x * 30, gy = (y) => 230 - y * 1.9
  const p = []
  for (let x = 0; x <= 10; x++) p.push(line(gx(x), gy(0), gx(x), gy(110), 'stroke-width="0.8" opacity="0.45"'))
  for (let y = 0; y <= 110; y += 10) p.push(line(gx(0), gy(y), gx(10), gy(y), 'stroke-width="0.8" opacity="0.45"'))
  p.push(line(gx(0), gy(0), gx(10.4), gy(0)), line(gx(0), gy(0), gx(0), gy(114)))
  for (let x = 2; x <= 10; x += 2) p.push(`<text x="${gx(x)}" y="${gy(0) + 16}" text-anchor="middle">${x}</text>`)
  for (let y = 10; y <= 110; y += 10) p.push(`<text x="${gx(0) - 6}" y="${gy(y) + 4}" text-anchor="end" font-size="11">${y}</text>`)
  p.push(t(gx(10.5), gy(0) + 4, 'x'), t(gx(0) + 6, gy(114) - 2, 'y'))
  p.push(line(gx(0), gy(82), gx(10), gy(97), 'stroke-width="2.6"'))
  for (const [x, y] of [[3.6, 90.5], [5.5, 87.5], [5.9, 93.5], [6.5, 94.5], [6.9, 89], [7.3, 90.5], [8.4, 97.5], [9.3, 93], [9.7, 99.5]]) p.push(dot(gx(x), gy(y), 4.2))
  save(17, p, 400, 262, 13)
}
// 19: right triangle with angles r and s
save(19, [
  line(40, 30, 40, 200), line(40, 200, 330, 200), line(40, 30, 330, 200), ra(40, 200, 0, -1, 1, 0, 12),
  `<text x="50" y="64" font-style="italic" font-size="16">r°</text><text x="282" y="190" font-style="italic" font-size="16" text-anchor="end">s°</text>`,
], 360, 225)
// 22: scatter plot (x 0-10, y 0-25)
{
  const gx = (x) => 50 + x * 34, gy = (y) => 220 - y * 8
  const p = []
  for (let x = 0; x <= 10; x++) p.push(line(gx(x), gy(0), gx(x), gy(25), 'stroke-width="0.8" opacity="0.4"'), `<text x="${gx(x)}" y="${gy(0) + 17}" text-anchor="middle">${x}</text>`)
  for (let y = 0; y <= 25; y += 5) p.push(line(gx(0), gy(y), gx(10), gy(y), 'stroke-width="0.8" opacity="0.4"'), `<text x="${gx(0) - 8}" y="${gy(y) + 4}" text-anchor="end">${y}</text>`)
  p.push(`<rect x="${gx(0)}" y="${gy(25)}" width="${gx(10) - gx(0)}" height="${gy(0) - gy(25)}" fill="none" stroke="${INK}" stroke-width="1.6"/>`)
  for (const [x, y] of [[1, 3], [2, 5], [3, 7], [4, 7], [5, 12.5], [6, 10], [7, 16], [8, 19.5], [9, 21], [10, 22.5]]) p.push(dot(gx(x), gy(y), 4.4))
  save(22, p, 420, 255, 13)
}
// 24: segment JK in the xy-plane (x -8..8, y 0..9)
{
  const g = 22, gx = (x) => 200 + x * g, gy = (y) => 190 - y * g
  const p = []
  for (let x = -8; x <= 8; x++) p.push(line(gx(x), gy(0), gx(x), gy(9.5), 'stroke-width="0.6" opacity="0.4"'))
  for (let y = 0; y <= 9; y++) p.push(line(gx(-8.4), gy(y), gx(8.4), gy(y), 'stroke-width="0.6" opacity="0.4"'))
  p.push(line(gx(-8.6), gy(0), gx(8.8), gy(0)), line(gx(0), gy(0.6), gx(0), gy(9.8)))
  p.push(t(gx(8.8) - 2, gy(0) - 6, 'x'), t(gx(0) + 7, gy(9.6), 'y'), t(gx(0) - 14, gy(0) + 15, 'O'))
  for (const x of [-8, -6, -4, -2, 2, 4, 6, 8]) p.push(`<text x="${gx(x)}" y="${gy(0) + 15}" text-anchor="middle" font-size="12">${String(x).replace('-', '−')}</text>`)
  for (const y of [2, 4, 6, 8]) p.push(`<text x="${gx(0) - 6}" y="${gy(y) + 4}" text-anchor="end" font-size="12">${y}</text>`)
  p.push(line(gx(-7), gy(4), gx(5), gy(7), 'stroke-width="2"'), dot(gx(-7), gy(4), 5), dot(gx(5), gy(7), 5))
  save(24, p, 400, 215, 13)
}
// 33: two histograms
{
  const p = []
  const hist = (ox, lo, label) => {
    const bw = 32, base = 150, ys = 10
    p.push(`<text x="${ox + 2 * bw + 4}" y="22" text-anchor="middle" font-weight="700">${label}</text>`)
    for (const v of [0, 4, 8, 12]) {
      p.push(line(ox, base - v * ys / 1, ox + 4 * bw, base - v * ys, 'stroke-width="0.7" opacity="0.4"'), `<text x="${ox - 6}" y="${base - v * ys + 4}" text-anchor="end" font-size="11">${v}</text>`)
    }
    ;[4, 8, 5, 8].forEach((h, i) => p.push(`<rect x="${ox + i * bw}" y="${base - h * ys}" width="${bw}" height="${h * ys}" fill="#9aa3b2" stroke="${INK}" stroke-width="1.6"/>`))
    for (let i = 0; i <= 4; i++) p.push(`<text x="${ox + i * bw}" y="${base + 15}" text-anchor="middle" font-size="11">${lo + 10 * i}</text>`)
    p.push(`<text x="${ox + 2 * bw}" y="${base + 33}" text-anchor="middle" font-weight="700" font-size="12">Integer</text>`)
  }
  hist(40, 10, 'Data Set X')
  hist(250, 20, 'Data Set Y')
  save(33, p, 420, 195, 13)
}
// 38: circle with chords
save(38, [
  `<circle cx="188" cy="190" r="165" fill="none" stroke="${INK}" stroke-width="1.8"/>`,
  line(34, 238, 348, 150, 'stroke-width="2"'), line(52, 100, 348, 150), line(52, 100, 127, 345), line(52, 100, 34, 238),
  ra(52, 100, 0.8, 0.12, 0.12, -0.8, 11), ra(95, 223, 0.98, 0.2, 0.2, -0.98, 9),
  t(38, 94, 'B'), t(354, 150, 'C'), t(18, 252, 'A'), t(88, 214, 'D'), t(124, 366, 'E'),
], 390, 385)
// 39: graph of y = f(x) - 11 (line through (0,1), slope -2)
{
  const g = 28, gx = (x) => 170 + x * g, gy = (y) => 300 - y * g
  const p = []
  for (let x = -5; x <= 5; x++) p.push(line(gx(x), gy(0), gx(x), gy(11), 'stroke-width="0.7" opacity="0.45"'))
  for (let y = 0; y <= 11; y++) p.push(line(gx(-5), gy(y), gx(5), gy(y), 'stroke-width="0.7" opacity="0.45"'))
  p.push(line(gx(-5.5), gy(0), gx(5.6), gy(0)), line(gx(0), gy(-0.8), gx(0), gy(11.8)))
  p.push(t(gx(5.6) + 2, gy(0) + 4, 'x'), t(gx(0) + 7, gy(11.8) + 4, 'y'))
  for (const x of [-4, -2, 2, 4]) p.push(`<text x="${gx(x)}" y="${gy(0) + 16}" text-anchor="middle" font-size="12">${String(x).replace('-', '−')}</text>`)
  for (const y of [2, 4, 6, 8, 10]) p.push(`<text x="${gx(0) - 6}" y="${gy(y) + 4}" text-anchor="end" font-size="12">${y}</text>`)
  p.push(line(gx(-5), gy(11), gx(0.5), gy(0), 'stroke-width="2.6"'))
  save(39, p, 340, 330, 13)
}
// 43: pond
save(43, [
  `<path d="M120 40 C60 70 55 160 70 200 C85 240 100 260 120 270 C130 215 100 175 128 130 C138 105 120 80 120 40" fill="none" stroke="${INK}" stroke-width="1.6"/>`,
  line(120, 40, 120, 270), line(120, 40, 330, 235), line(120, 270, 330, 175), line(330, 175, 330, 235),
  t(110, 28, 'P'), t(112, 288, 'T'), t(338, 172, 'S'), t(336, 252, 'R'), t(284, 186, 'Q'), t(8, 158, 'x feet'),
], 390, 300)
console.log('figures written')

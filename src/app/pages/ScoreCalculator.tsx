import { useState } from 'react'
import { scaleSection } from '../store'

type Mods = [number, number]

/** One section of the test: a slider for each module, then the section score from both together. */
function Section({ label, value, max, onChange }: { label: string; value: Mods; max: number; onChange: (v: Mods) => void }) {
  const right = value[0] + value[1]
  return (
    <section className="card p-6" aria-label={label}>
      <h2 className="text-[16px] font-semibold">{label}</h2>
      {value.map((v, i) => {
        const id = `${label}-m${i + 1}`
        return (
          <div key={id} className="mt-5">
            <div className="flex items-baseline justify-between gap-3">
              <label className="text-[14px] font-medium" htmlFor={id}>
                Module {i + 1}
              </label>
              <span className="text-[13px] tabular-nums text-moss">
                {v} / {max} correct
              </span>
            </div>
            <input id={id} type="range" min={0} max={max} value={v} onChange={(e) => onChange(i ? [value[0], Number(e.target.value)] : [Number(e.target.value), value[1]])} className="mt-2 h-6 w-full cursor-pointer accent-[#c8103f]" />
          </div>
        )
      })}
      <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
        <p className="font-serif text-[34px] leading-none tabular-nums">{scaleSection(right, max * 2)}</p>
        <p className="text-[13px] tabular-nums text-moss">
          {right} / {max * 2} in total
        </p>
      </div>
    </section>
  )
}

export default function ScoreCalculator() {
  const [rw, setRw] = useState<Mods>([21, 19])
  const [m, setM] = useState<Mods>([17, 15])
  const total = scaleSection(rw[0] + rw[1], 54) + scaleSection(m[0] + m[1], 44)
  return (
    <div>
      <h1 className="display text-[clamp(2rem,4vw,2.75rem)]">Score calculator</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-moss">Set how many you got right in each module to see roughly what a raw score converts to. The real SAT is adaptive, so the exact score also depends on which questions you got right — treat this as an estimate.</p>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr_0.8fr]">
        <Section label="Reading & Writing" value={rw} max={27} onChange={setRw} />
        <Section label="Math" value={m} max={22} onChange={setM} />
        <section className="flex flex-col justify-center rounded-[24px] bg-pine p-6 text-cream">
          <p className="text-[13px] text-cream/55">Estimated SAT total</p>
          <p className="display mt-1 text-[64px] leading-none tabular-nums">{total}</p>
          <p className="mt-3 text-[12.5px] text-cream/55">
            Likely range {Math.max(400, total - 40)}–{Math.min(1600, total + 40)}
          </p>
        </section>
      </div>
      <section className="card mt-4 p-6">
        <h2 className="text-[15px] font-semibold">What each 10 points costs</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-pine/80">
          Around the middle of the scale, one extra correct answer is worth roughly 10–20 section points. Near the top, single mistakes cost more — which is why fixing your repeated mistakes is the fastest way past 1400.
        </p>
      </section>
    </div>
  )
}

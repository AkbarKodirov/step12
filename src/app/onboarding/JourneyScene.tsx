import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { City, STARS } from '../../auth/NightScene'
import { SKILLS, type Profile } from '../store'

/** Distance between two stops on the road, in drawing units. */
const STOP = 420
const LAST = 6
const GROUND = 478
/** Humo's pose at each stop. */
const POSES = ['hello', 'scholar', 'thinking', 'explain', 'reading', 'cheer', 'celebrate']
const WALK = { duration: 1.25, ease: [0.45, 0.05, 0.25, 1] as const }
const POP = { type: 'spring' as const, stiffness: 240, damping: 17 }
const DAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

const label = { fontFamily: 'var(--font-sans)', fontWeight: 650, textAnchor: 'middle' as const }
const number = { fontFamily: 'var(--font-serif)', fontWeight: 500, textAnchor: 'middle' as const }

function Pole({ x, top }: { x: number; top: number }) {
  return <rect x={x - 4} y={top} width="8" height={GROUND - top + 6} rx="3" fill="#8a5a45" />
}

/** The flag climbs as the target score goes up. */
function Aim({ p }: { p: Profile }) {
  const y = 398 - ((p.target - 900) / 700) * 150
  return (
    <>
      <Pole x={400} top={222} />
      <circle cx="400" cy="218" r="7" fill="#e8c27a" />
      <motion.g initial={false} animate={{ y }} transition={POP}>
        <path d="M404,0 H524 L504,29 L524,58 H404 Z" fill="#c8103f" />
        <text x="456" y="39" fontSize="29" fill="#fff" style={number}>{p.target}</text>
      </motion.g>
    </>
  )
}

function TestDay({ p, weeks }: { p: Profile; weeks: number | null }) {
  const d = p.testDate ? new Date(`${p.testDate}T00:00:00Z`) : null
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { ...o, timeZone: 'UTC' }).format(d!)
  return (
    <>
      <Pole x={398} top={400} />
      <Pole x={502} top={400} />
      <rect x="376" y="262" width="148" height="158" rx="14" fill="#fff" />
      <path d="M376,300 V276 a14,14 0 0 1 14,-14 H510 a14,14 0 0 1 14,14 V300 Z" fill="#c8103f" />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.g key={p.testDate ?? 'none'} initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          <text x="450" y="288" fontSize="17" fill="#fff" style={label}>{d ? f({ month: 'long' }) : 'SAT day'}</text>
          <text x="450" y="368" fontSize="62" fill="#0b1d36" style={number}>{d ? f({ day: 'numeric' }) : '?'}</text>
          <text x="450" y="402" fontSize="16" fill="#566174" style={label}>{weeks ? `${weeks} ${weeks === 1 ? 'week' : 'weeks'}` : 'not set yet'}</text>
        </motion.g>
      </AnimatePresence>
    </>
  )
}

/** Two towers: where the student is now, and the target. */
function Level({ p }: { p: Profile }) {
  const h = (score: number) => 34 + ((score - 400) / 1200) * 168
  const now = p.level && p.level !== 'new' ? p.current : null
  const nowTop = GROUND - (now ? h(now) : 58)
  const goalTop = GROUND - h(p.target)
  return (
    <>
      <motion.rect x="372" width="68" rx="6" fill="#2796a6" initial={false} animate={{ attrY: nowTop, height: GROUND - nowTop + 6 }} transition={POP} />
      <motion.text x="406" fontSize="27" fill="#fff6e0" style={number} initial={false} animate={{ attrY: nowTop - 13 }} transition={POP}>{now ?? '?'}</motion.text>
      <text x="406" y={GROUND - 12} fontSize="16" fill="#fff" style={label}>now</text>
      <motion.rect x="460" width="68" rx="6" fill="#c8103f" initial={false} animate={{ attrY: goalTop, height: GROUND - goalTop + 6 }} transition={POP} />
      <motion.text x="494" fontSize="27" fill="#fff6e0" style={number} initial={false} animate={{ attrY: goalTop - 13 }} transition={POP}>{p.target}</motion.text>
      <text x="494" y={GROUND - 12} fontSize="16" fill="#fff" style={label}>goal</text>
    </>
  )
}

/** One lantern for each skill. The chosen ones light up. */
function Lanterns({ p }: { p: Profile }) {
  return (
    <>
      <Pole x={350} top={236} />
      <Pole x={560} top={236} />
      {[0, 1].map((row) => {
        const top = 246 + row * 84
        return (
          <g key={row}>
            <path d={`M350,${top} Q455,${top + 56} 560,${top}`} fill="none" stroke="#e8c27a" strokeWidth="2.5" />
            {SKILLS.slice(row * 6, row * 6 + 6).map((sk, i) => {
              const t = (i + 0.7) / 6.4
              const x = 350 + 210 * t
              const y = top + 112 * t * (1 - t)
              const on = !!p.focus?.includes(sk)
              return (
                <g key={sk}>
                  <motion.circle cx={x} cy={y + 20} r="27" fill="#f6c677" initial={false} animate={{ opacity: on ? 0.32 : 0 }} />
                  <path d={`M${x},${y} v7`} stroke="#e8c27a" strokeWidth="2" />
                  <motion.rect x={x - 9} y={y + 7} width="18" height="25" rx="7" initial={false} animate={{ fill: on ? '#ffd98a' : '#3f4a66' }} transition={{ duration: 0.25 }} />
                </g>
              )
            })}
          </g>
        )
      })}
    </>
  )
}

/** Seven trees, Monday to Sunday. Study days grow, and longer days grow taller. */
function Week({ p }: { p: Profile }) {
  const tall = 70 + ((p.minutesPerDay ?? 60) / 120) * 110
  return (
    <>
      {DAY.map((d, i) => {
        const x = 340 + i * 37
        const on = !!p.studyDays?.includes(i)
        return (
          <g key={i}>
            <rect x={x - 3} y={GROUND - 14} width="6" height="18" fill="#8a5a45" />
            <motion.path
              d={`M${x},${GROUND - 100} C${x + 21},${GROUND - 60} ${x + 18},${GROUND - 10} ${x},${GROUND - 10} C${x - 18},${GROUND - 10} ${x - 21},${GROUND - 60} ${x},${GROUND - 100} Z`}
              style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }}
              initial={false}
              animate={{ scaleY: on ? tall / 90 : 0.24, scaleX: on ? 1 : 0.6, fill: on ? '#4fae8d' : '#33616a' }}
              transition={{ ...POP, delay: i * 0.03 }}
            />
            <text x={x} y={GROUND + 30} fontSize="17" fill="#fff6e0" fillOpacity={on ? 1 : 0.55} style={label}>{d}</text>
          </g>
        )
      })}
    </>
  )
}

/** A stop on the road: it pops up when Humo gets close. */
function Stop({ i, step, children }: { i: number; step: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${i * STOP},0)`}>
      <motion.g style={{ transformBox: 'fill-box', originX: 0.5, originY: 1 }} initial={false} animate={i <= step ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }} transition={{ ...POP, delay: i === step ? 0.55 : 0 }}>
        {children}
      </motion.g>
    </g>
  )
}

/**
 * The picture beside the setup questions. Humo walks one stop further along the road with every answer,
 * from night to sunrise, and each stop shows what the student has just chosen.
 * Everything is drawn here as SVG. People who ask for less motion see each stop without the walk.
 */
export function JourneyScene({ step, profile: p, weeks, ready, className = '' }: { step: number; profile: Profile; weeks: number | null; ready: boolean; className?: string }) {
  // which way Humo faces: back when the student goes back
  const [seen, setSeen] = useState({ step, back: false })
  if (seen.step !== step) setSeen({ step, back: step < seen.step })
  useEffect(() => {
    // fetch every pose now, so Humo never disappears between two stops
    POSES.forEach((n) => (new Image().src = `/brand/mascot/${n}.png`))
  }, [])
  const far = step / LAST
  const move = (depth: number) => ({ initial: false as const, animate: { x: -step * STOP * depth }, transition: WALK })
  return (
    <div aria-hidden className={`relative overflow-hidden bg-[#0b1d36] ${className}`}>
      <svg viewBox="0 0 700 620" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id="js-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#071529" />
            <stop offset=".5" stopColor="#1a335e" />
            <stop offset=".8" stopColor="#5a3560" />
          </linearGradient>
          <linearGradient id="js-dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#27466f" />
            <stop offset=".36" stopColor="#9a5570" />
            <stop offset=".6" stopColor="#ee9a63" />
            <stop offset=".78" stopColor="#fbd08a" />
          </linearGradient>
        </defs>
        <rect y="-600" width="700" height="1220" fill="#071529" />
        <rect width="700" height="620" fill="url(#js-night)" />
        <motion.rect y="-2" width="700" height="622" fill="url(#js-dawn)" initial={false} animate={{ opacity: far ** 1.6 }} transition={WALK} />
        <motion.g initial={false} animate={{ opacity: 1 - far * 0.85 }} transition={WALK}>
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y * 0.8} r={s.r} fill="#fff6e0" className={i % 3 ? undefined : 'ns-twinkle'} style={{ animationDelay: `${s.d}s` }} opacity={0.85 - s.y / 900} />
          ))}
          <path className="ns-shoot" d="M200,120 l74,30" stroke="#fff6e0" strokeWidth="2" strokeLinecap="round" />
        </motion.g>
        <motion.g initial={false} animate={{ y: far * 330, opacity: 1 - far * 0.9 }} transition={WALK}>
          <path transform="translate(-26,-70)" d="M548,196 a46,46 0 1 0 34,74 a37,37 0 1 1 -34,-74" fill="#fbe6b8" />
        </motion.g>
        <motion.g initial={false} animate={{ y: ready ? 0 : step === LAST ? 90 : 300 }} transition={{ duration: 1.8, ease: 'easeOut' }}>
          <circle cx="430" cy="252" r="120" fill="#ffe7a8" opacity=".35" />
          <circle cx="430" cy="252" r="76" fill="#ffe7a8" />
        </motion.g>

        <motion.g {...move(0.08)}>
          <path d="M-60,470 L70,330 L160,420 L280,290 L400,420 L480,350 L600,450 L740,300 L860,410 L980,340 L1100,470 V640 H-60 Z" fill="#3b2f5e" />
          <path d="M280,290 L316,329 L298,342 L278,327 L256,341 L244,330 Z M740,300 L774,336 L756,349 L736,334 L716,346 L706,336 Z" fill="#e3b9a8" opacity=".75" />
        </motion.g>
        <motion.g {...move(0.3)}>
          <path d="M-60,440 C80,400 200,428 340,440 C480,452 600,396 760,424 C900,448 1040,398 1200,430 C1340,456 1420,410 1560,440 V640 H-60 Z" fill="#1d4a4c" />
        </motion.g>

        <motion.g {...move(1)}>
          <g transform={`translate(${LAST * STOP + 75},${GROUND - 650})`}>
            <City />
          </g>
          <rect x="-200" y={GROUND} width={LAST * STOP + 1200} height="260" fill="#12353b" />
          <rect x="-200" y={GROUND + 2} width={LAST * STOP + 1200} height="42" fill="#0e2b31" />
          <path d={`M-200,${GROUND + 72} H${LAST * STOP + 1000}`} stroke="#d9a878" strokeWidth="50" />
          <path d={`M-200,${GROUND + 72} H${LAST * STOP + 1000}`} stroke="#fff6e0" strokeOpacity=".55" strokeWidth="4" strokeDasharray="26 22" />
          <Stop i={0} step={step}>
            <Pole x={450} top={300} />
            <path d="M362,300 H516 L546,331 L516,362 H362 Z" fill="#c9946a" />
            <text x="446" y="341" fontSize="28" fill="#0b1d36" style={number}>Your SAT</text>
          </Stop>
          <Stop i={1} step={step}><Aim p={p} /></Stop>
          <Stop i={2} step={step}><TestDay p={p} weeks={weeks} /></Stop>
          <Stop i={3} step={step}><Level p={p} /></Stop>
          <Stop i={4} step={step}><Lanterns p={p} /></Stop>
          <Stop i={5} step={step}><Week p={p} /></Stop>
        </motion.g>

        {/* Humo hops along while the road moves under him */}
        <ellipse cx="226" cy={GROUND + 74} rx="62" ry="9" fill="#071d24" opacity=".45" />
        <motion.g key={step} initial={{ y: 0 }} animate={{ y: [0, -34, 0, -34, 0, -22, 0] }} transition={{ duration: 1.25, ease: 'easeInOut' }}>
          <g transform={seen.back ? 'translate(452,0) scale(-1,1)' : undefined}>
            <image className="ns-breathe" href={`/brand/mascot/${step === LAST && !ready ? 'thinking' : POSES[step]}.png`} x="122" y={GROUND - 112} width="208" height="208" />
          </g>
        </motion.g>
      </svg>
    </div>
  )
}

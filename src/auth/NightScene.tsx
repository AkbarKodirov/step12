import { useEffect, useRef } from 'react'

/** Fixed star positions (x, y, radius, delay) so the sky never changes between renders. */
export const STARS = Array.from({ length: 58 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453
    return v - Math.floor(v)
  }
  return { x: r(1) * 900 - 100, y: r(2) * 470, r: 0.8 + r(3) * 1.5, d: r(4) * 6 }
})

/** A ribbed turquoise dome on a tiled drum, like the ones in Samarkand. */
function Dome({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w * 1.28
  const side = (k: number) => `M${x - w * k},${y} C${x - w * 1.22 * k},${y - h * 0.5} ${x - w * 0.62 * k},${y - h * 0.84} ${x},${y - h}`
  return (
    <g>
      <rect x={x - w * 0.86} y={y - 2} width={w * 1.72} height={w * 0.62} fill="#b9835c" />
      <rect x={x - w * 0.86} y={y + w * 0.1} width={w * 1.72} height={w * 0.16} fill="#1c6f86" />
      <path d={`${side(1)} C${x + w * 0.62},${y - h * 0.84} ${x + w * 1.22},${y - h * 0.5} ${x + w},${y} Z`} fill="#2796a6" />
      <path d={`M${x + w * 0.2},${y} C${x + w * 0.3},${y - h * 0.5} ${x + w * 0.16},${y - h * 0.84} ${x},${y - h} C${x + w * 0.62},${y - h * 0.84} ${x + w * 1.22},${y - h * 0.5} ${x + w},${y} Z`} fill="#1a7285" />
      {[-0.78, -0.5, -0.2, 0.2, 0.5, 0.78].map((k) => (
        <path key={k} d={side(-k)} fill="none" stroke="#7fd0cf" strokeOpacity=".5" strokeWidth="1.6" />
      ))}
      <path d={`M${x},${y - h} v${-w * 0.3}`} stroke="#e8c27a" strokeWidth="2.4" />
      <circle cx={x} cy={y - h - w * 0.32} r="3.2" fill="#e8c27a" />
    </g>
  )
}

function Minaret({ x, top }: { x: number; top: number }) {
  return (
    <g>
      <path d={`M${x - 13},640 L${x - 9},${top} h18 L${x + 13},640 Z`} fill="#a87250" />
      <path d={`M${x + 1},640 V${top} h8 L${x + 13},640 Z`} fill="#8a5a45" />
      {[0.12, 0.34, 0.56].map((k) => (
        <rect key={k} x={x - 11} y={top + (640 - top) * k} width="22" height="7" fill="#1f7f92" />
      ))}
      <path d={`M${x - 15},${top} h30 l-4,-13 h-22 Z`} fill="#c08a62" />
      <path d={`M${x - 9},${top - 13} q9,-17 18,0 Z`} fill="#2796a6" />
    </g>
  )
}

/** Portal, domes and minarets. It stands on y = 650 and is centred on x = 350. */
export function City() {
  return (
    <>
      <Minaret x={196} top={408} />
      <Minaret x={504} top={408} />
      <Dome x={262} y={520} w={42} />
      <Dome x={438} y={520} w={42} />
      <rect x="206" y="540" width="288" height="110" fill="#b9835c" />
      <rect x="350" y="540" width="144" height="110" fill="#a06d4f" />
        {/* the great portal */}
      <rect x="282" y="436" width="136" height="214" fill="#c9946a" />
      <rect x="290" y="444" width="120" height="206" fill="#1f7f92" />
      <rect x="299" y="453" width="102" height="197" fill="#c9946a" />
      <path d="M308,650 V530 C308,496 332,482 350,466 C368,482 392,496 392,530 V650 Z" fill="#17496a" />
      <path d="M322,650 V544 C322,518 338,506 350,494 C362,506 378,518 378,544 V650 Z" fill="#f6c677" />
        {[222, 246, 444, 468].map((x) => (
        <path key={x} d={`M${x},606 v-28 q8,-16 16,0 v28 Z`} fill="#f6c677" />
        ))}
    </>
  )
}

/** Lets the layers inside an element shift a little with the mouse. Off for touch and for people who ask for less motion. */
function useParallax() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let frame = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--px', String(e.clientX / window.innerWidth - 0.5))
        el.style.setProperty('--py', String(e.clientY / window.innerHeight - 0.5))
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
    }
  }, [])
  return ref
}

/**
 * The picture beside the sign-in form: Humo and friends on the road to an old Uzbek city at night.
 * Drawn here as SVG, so it stays sharp and light. Layers shift a little with the mouse, stars twinkle
 * and the birds breathe; people who ask for less motion get a still picture.
 */
export function NightScene({ className = '' }: { className?: string }) {
  const ref = useParallax()
  return (
    <div ref={ref} aria-hidden className={`night-scene relative overflow-hidden bg-[#0b1d36] ${className}`}>
      <svg viewBox="0 0 700 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 -bottom-9 aspect-[7/9] w-full lg:inset-0 lg:aspect-auto lg:h-full">
        <defs>
          <linearGradient id="ns-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#071529" />
            <stop offset=".3" stopColor="#15305a" />
            <stop offset=".44" stopColor="#5a3560" />
            <stop offset=".56" stopColor="#c0574f" />
            <stop offset=".66" stopColor="#efa766" />
          </linearGradient>
        </defs>
        <rect x="-300" width="1300" height="900" fill="url(#ns-sky)" />
        <g className="ns-layer" style={{ '--depth': 6 } as React.CSSProperties}>
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff6e0" className={i % 3 ? undefined : 'ns-twinkle'} style={{ animationDelay: `${s.d}s` }} opacity={0.85 - s.y / 900} />
          ))}
          <path d="M548,196 a46,46 0 1 0 34,74 a37,37 0 1 1 -34,-74" fill="#fbe6b8" />
          <path className="ns-shoot" d="M120,90 l74,30" stroke="#fff6e0" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g className="ns-layer" style={{ '--depth': 12 } as React.CSSProperties}>
          <path d="M-300,640 L-120,470 L-40,540 L70,420 L170,530 L250,470 L360,590 L470,440 L560,540 L640,480 L760,590 L880,470 L1000,640 V900 H-300 Z" fill="#3b2f5e" />
          <path d="M70,420 L104,458 L84,470 L66,456 L44,470 L36,457 Z M470,440 L502,474 L482,488 L466,472 L446,484 L438,475 Z" fill="#e3b9a8" opacity=".75" />
        </g>
        <g className="ns-layer" style={{ '--depth': 20 } as React.CSSProperties}>
          <City />
        </g>
        <g className="ns-layer" style={{ '--depth': 34 } as React.CSSProperties}>
          <path d="M-300,668 C-120,606 60,622 200,648 C330,672 420,628 560,634 C740,642 860,610 1000,640 V960 H-300 Z" fill="#1d4a4c" />
          <path d="M322,650 C300,690 250,706 292,752 C330,794 250,830 170,960 H560 C520,850 440,800 414,756 C390,712 398,690 378,650 Z" fill="#d9a878" />
        </g>
        <g className="ns-layer" style={{ '--depth': 52 } as React.CSSProperties}>
          <path d="M-300,760 C-160,700 40,706 150,772 C240,826 210,880 200,980 H-300 Z" fill="#12353b" />
          <path d="M1000,730 C820,700 640,724 540,790 C470,836 500,900 510,980 H1000 Z" fill="#12353b" />
          <ellipse cx="146" cy="846" rx="92" ry="15" fill="#071d24" opacity=".6" />
          <ellipse cx="580" cy="830" rx="66" ry="11" fill="#071d24" opacity=".6" />
          <image className="ns-breathe" href="/brand/mascot/scholar.png" x="18" y="606" width="260" height="260" />
          <image className="ns-breathe" style={{ animationDelay: '-1.6s' }} href="/brand/mascot/reading.png" x="500" y="680" width="164" height="164" />
          <image className="ns-breathe" style={{ animationDelay: '-2.7s' }} href="/brand/mascot/hello.png" x="388" y="640" width="96" height="96" />
        </g>
      </svg>
    </div>
  )
}

/** Stars for wide areas, spread over a 1600 x 600 sky. */
export function Stars({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1600 600" preserveAspectRatio="xMidYMin slice" className={`pointer-events-none absolute inset-0 h-full max-h-[36rem] w-full ${className}`}>
      {STARS.map((s, i) => (
        <circle key={i} cx={(s.x + 100) * 1.78} cy={s.y * 0.8} r={s.r * 0.85} fill="#fff6e0" className={i % 3 ? undefined : 'ns-twinkle'} style={{ animationDelay: `${s.d}s` }} opacity={0.75 - s.y / 650} />
      ))}
      <path className="ns-shoot" d="M640,60 l74,30" stroke="#fff6e0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** The same city as a wide view, behind the top of the homepage. The parent decides the size. */
export function NightCity({ className = '' }: { className?: string }) {
  const ref = useParallax()
  return (
    <div ref={ref} aria-hidden className={`night-city pointer-events-none overflow-hidden ${className}`}>
      <Stars className="ns-layer" />
      <svg viewBox="0 0 1600 340" preserveAspectRatio="xMidYMax slice" className="night-city-land absolute inset-x-0 bottom-0 w-full overflow-visible">
        <g className="ns-layer" style={{ '--depth': 10 } as React.CSSProperties}>
          <path d="M-60,300 L70,120 L150,190 L270,70 L390,200 L470,140 L600,240 L760,130 L900,230 L1040,110 L1130,190 L1270,50 L1400,190 L1500,110 L1660,280 V360 H-60 Z" fill="#3b2f5e" />
          <path d="M270,70 L306,109 L288,122 L268,107 L246,122 L234,111 Z M1270,50 L1306,89 L1290,104 L1266,88 L1244,102 L1236,90 Z" fill="#e3b9a8" opacity=".75" />
        </g>
        <g className="ns-layer" style={{ '--depth': 18 } as React.CSSProperties}>
          <g transform="translate(468,-367) scale(.95)">
            <City />
          </g>
        </g>
        <g className="ns-layer" style={{ '--depth': 30 } as React.CSSProperties}>
          <path d="M-60,262 C160,206 380,226 620,248 C760,262 880,236 1040,232 C1260,226 1440,206 1660,250 V380 H-60 Z" fill="#1d4a4c" />
          <path d="M773,249 C750,276 700,284 726,306 C750,326 690,340 640,380 H960 C930,340 880,326 858,306 C836,284 846,274 827,247 Z" fill="#d9a878" />
        </g>
        <g className="ns-layer" style={{ '--depth': 46 } as React.CSSProperties}>
          <path d="M-60,300 C140,250 380,262 560,300 C640,318 660,340 650,380 H-60 Z" fill="#12353b" />
          <path d="M1660,286 C1440,250 1200,262 1040,300 C960,320 940,342 950,380 H1660 Z" fill="#12353b" />
          <ellipse cx="566" cy="319" rx="50" ry="8" fill="#071d24" opacity=".6" />
          <ellipse cx="1040" cy="321" rx="42" ry="7" fill="#071d24" opacity=".6" />
          <image className="ns-breathe" href="/brand/mascot/scholar.png" x="494" y="180" width="148" height="148" />
          <image className="ns-breathe" style={{ animationDelay: '-1.6s' }} href="/brand/mascot/reading.png" x="982" y="212" width="116" height="116" />
          <image className="ns-breathe" style={{ animationDelay: '-2.7s' }} href="/brand/mascot/hello.png" x="862" y="218" width="74" height="74" />
        </g>
      </svg>
    </div>
  )
}

import { Link } from 'react-router-dom'
import type { SkillStat } from '../store'

/** Weakest skills first — the order students should fix them in. */
export function SkillBars({ stats, dark = false }: { stats: SkillStat[]; dark?: boolean }) {
  return (
    <ul className="grid gap-x-10 gap-y-3 md:grid-cols-2">
      {stats.map((s) => {
        const pct = Math.round((s.right / s.total) * 100)
        const tone = pct >= 80 ? 'bg-emerald-600' : pct >= 60 ? 'bg-amber-500' : 'bg-red-600'
        return (
          <li key={s.skill}>
            <div className="flex justify-between text-[14px]">
              <span className="flex items-center gap-2">
                {s.skill}
                {!dark && pct < 80 && (
                  <Link to={`/app/practice/run?skills=${encodeURIComponent(s.skill)}&status=unsolved&order=random&n=10`} className="text-[13px] font-semibold text-jg-600 underline-offset-2 hover:underline">
                    Practice
                  </Link>
                )}
              </span>
              <span className={`tabular-nums ${dark ? 'text-cream/55' : 'text-moss'}`}>
                {s.right}/{s.total} · {pct}%
              </span>
            </div>
            <div className={`mt-1.5 h-1.5 overflow-hidden rounded-full ${dark ? 'bg-white/10' : 'bg-soft'}`}>
              <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.max(pct, 3)}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

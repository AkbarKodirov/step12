import { Link } from 'react-router-dom'
import { Mascot } from '../../brand/Mascot'

/** An empty screen that says what will appear here and how to get it. */
export function EmptyState({ title, body, action }: { title: string; body?: string; action?: { to: string; label: string } }) {
  return (
    <div className="card px-6 py-10 text-center">
      <Mascot pose="reading" className="mx-auto size-28" />
      <p className="mt-4 text-[19px] font-semibold">{title}</p>
      {body && <p className="mx-auto mt-1.5 max-w-md text-[15px] leading-relaxed text-moss">{body}</p>}
      {action && (
        <Link to={action.to} className="btn btn-primary mt-5 h-11 px-6 text-[15px]">
          {action.label}
        </Link>
      )}
    </div>
  )
}

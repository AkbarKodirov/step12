import { useRef, type MouseEvent, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'

/** True for a click on the dark area around an open <dialog>. */
export function clickedOutside(e: MouseEvent<HTMLDialogElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  return e.target === e.currentTarget && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
}

/** The menu button on small screens, with the panel that slides in from the right. */
export function MobileMenu({ children }: { children: (close: () => void) => ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = () => ref.current?.close()
  return (
    <>
      <button type="button" className="home-menu" aria-label="Open navigation" onClick={() => ref.current?.showModal()}>
        <Menu size={23} />
      </button>
      <dialog ref={ref} className="home-dialog home-mobile-sheet" aria-label="Menu" onClick={(e) => clickedOutside(e) && close()}>
        <h2>Humo Prep</h2>
        <button type="button" className="home-dialog-close" aria-label="Close" onClick={close}>
          <X size={18} />
        </button>
        {children(close)}
      </dialog>
    </>
  )
}

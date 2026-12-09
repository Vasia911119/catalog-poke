import { useEffect, useState, type RefObject } from 'react'

/** The button appears after the page is scrolled down by this many pixels. */
export const SHOW_AFTER_PX = 400

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/** Scrolling counts as stopped when no scroll event came for this long. */
export const SCROLL_STOP_MS = 150

type Props = {
  /**
   * Gets keyboard focus after the click. The button disappears near the top of the page,
   * so without this the focus would fall back to <body>.
   */
  focusTargetRef?: RefObject<HTMLElement | null>
}

export function ScrollToTopButton({ focusTargetRef }: Props) {
  const [visible, setVisible] = useState(false)
  const [scrollingUp, setScrollingUp] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let stopTimer: ReturnType<typeof setTimeout> | undefined

    const update = () => {
      const y = window.scrollY
      setVisible(y > SHOW_AFTER_PX)
      if (y < lastY) {
        setScrollingUp(true)
        clearTimeout(stopTimer)
        stopTimer = setTimeout(() => setScrollingUp(false), SCROLL_STOP_MS)
      } else if (y > lastY) {
        clearTimeout(stopTimer)
        setScrollingUp(false)
      }
      lastY = y
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      clearTimeout(stopTimer)
    }
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      aria-label="Прокрутити вгору"
      title="Прокрутити вгору"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        // preventScroll: focus must not cut the smooth scroll short.
        focusTargetRef?.current?.focus({ preventScroll: true })
      }}
      className="group fixed right-6 bottom-6 z-10 h-14 w-14 cursor-pointer rounded-full opacity-70 shadow-lg transition-[opacity,box-shadow] outline-none hover:opacity-100 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-slate-400"
    >
      {/* Spins on hover; spins the other way (counterclockwise) while the page scrolls up. */}
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        data-scrolling-up={scrollingUp || undefined}
        className={`h-full w-full motion-safe:group-hover:animate-spin motion-safe:group-focus-visible:animate-spin ${
          scrollingUp ? 'motion-safe:animate-spin motion-safe:[animation-direction:reverse]' : ''
        }`}
      >
        <path d="M2 50a48 48 0 0 1 96 0z" fill="#ef4444" />
        <path d="M2 50a48 48 0 0 0 96 0z" fill="#ffffff" />
        <circle cx="50" cy="50" r="47" fill="none" stroke="#1e293b" strokeWidth="6" />
        <rect x="2" y="46" width="96" height="8" fill="#1e293b" />
        <circle cx="50" cy="50" r="15" fill="#ffffff" stroke="#1e293b" strokeWidth="6" />
        <circle cx="50" cy="50" r="6" fill="#ffffff" stroke="#1e293b" strokeWidth="3" />
      </svg>
    </button>
  )
}

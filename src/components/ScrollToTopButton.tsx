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
  // Which way the ball turns with the scroll: counterclockwise up, clockwise down.
  const [spin, setSpin] = useState<'clockwise' | 'counterclockwise' | null>(null)

  useEffect(() => {
    let lastY = window.scrollY
    let stopTimer: ReturnType<typeof setTimeout> | undefined

    const update = () => {
      const y = window.scrollY
      setVisible(y > SHOW_AFTER_PX)
      if (y < lastY) {
        setSpin('counterclockwise')
      } else if (y > lastY) {
        setSpin('clockwise')
      }
      if (y !== lastY) {
        clearTimeout(stopTimer)
        // The ball keeps turning for a short while after the scroll events stop.
        stopTimer = setTimeout(() => setSpin(null), SCROLL_STOP_MS)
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
      className="group fixed right-6 bottom-6 z-10 h-14 w-14 cursor-pointer rounded-full opacity-70 shadow-lg transition-[opacity,box-shadow] outline-none hover:opacity-100 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-slate-400 dark:focus-visible:ring-slate-500"
    >
      {/* On hover the ball turns like a planet: the silhouette stays round while the button
          orbits across the face and passes behind it. While the page scrolls the whole ball
          turns in the screen plane: counterclockwise up, clockwise down. The scroll spin wins
          over the planet turn so the two animations never fight. */}
      <span className="relative block h-full w-full">
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          data-spin={spin ?? undefined}
          className={`h-full w-full ${
            spin === 'counterclockwise'
              ? 'motion-safe:animate-spin motion-safe:[animation-direction:reverse]'
              : spin === 'clockwise'
                ? 'motion-safe:animate-spin'
                : ''
          }`}
        >
          {/* Colors are classes, not attributes, so the dark theme can make the ball darker. */}
          <path d="M2 50a48 48 0 0 1 96 0z" className="fill-red-500 dark:fill-red-700" />
          <path d="M2 50a48 48 0 0 0 96 0z" className="fill-white dark:fill-slate-400" />
          <circle cx="50" cy="50" r="47" fill="none" strokeWidth="6" className="stroke-slate-800 dark:stroke-slate-950" />
          <rect x="2" y="46" width="96" height="8" className="fill-slate-800 dark:fill-slate-950" />
          <g
            className={`[transform-box:fill-box] [transform-origin:center] ${
              spin
                ? ''
                : 'motion-safe:group-hover:animate-[planet-spin_3s_linear_infinite] motion-safe:group-focus-visible:animate-[planet-spin_3s_linear_infinite]'
            }`}
          >
            <circle cx="50" cy="50" r="15" strokeWidth="6" className="fill-white stroke-slate-800 dark:fill-slate-400 dark:stroke-slate-950" />
            <circle cx="50" cy="50" r="6" strokeWidth="3" className="fill-white stroke-slate-800 dark:fill-slate-400 dark:stroke-slate-950" />
          </g>
        </svg>
        {/* Static lighting over the ball: a lit top-left and a dark rim make the flat drawing
            read as a sphere while the button travels across it. */}
        <svg viewBox="0 0 100 100" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id="pokeball-shading" cx="35%" cy="30%" r="80%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="50" fill="url(#pokeball-shading)" />
        </svg>
      </span>
    </button>
  )
}

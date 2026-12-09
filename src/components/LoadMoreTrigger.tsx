import { useEffect, useRef } from 'react'

/**
 * Invisible element below the grid. Calls onVisible when it comes near the viewport.
 * Remount it (change its key) after each load: a new observer reports the current state,
 * so the next page loads even if the trigger is still on screen.
 */
export function LoadMoreTrigger({ onVisible }: { onVisible: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onVisible()
      },
      { rootMargin: '200px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [onVisible])

  return <div ref={ref} data-testid="load-more-trigger" aria-hidden="true" className="h-px" />
}

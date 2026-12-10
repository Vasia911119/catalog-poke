import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SCROLL_STOP_MS, SHOW_AFTER_PX, ScrollToTopButton } from './ScrollToTopButton'

function scrollPageTo(y: number) {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true, writable: true })
  act(() => {
    window.dispatchEvent(new Event('scroll'))
  })
}

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: reduce && query.includes('reduce'), media: query })),
  )
}

afterEach(() => {
  vi.useRealTimers()
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true })
})

describe('ScrollToTopButton', () => {
  const getButton = () => screen.queryByRole('button', { name: 'Прокрутити вгору' })

  it('is hidden at the top of the page', () => {
    render(<ScrollToTopButton />)

    expect(getButton()).not.toBeInTheDocument()
  })

  it('appears after scrolling down and hides again at the top', () => {
    render(<ScrollToTopButton />)

    scrollPageTo(SHOW_AFTER_PX + 1)
    expect(getButton()).toBeInTheDocument()

    scrollPageTo(0)
    expect(getButton()).not.toBeInTheDocument()
  })

  it('scrolls to the top smoothly on click', () => {
    stubReducedMotion(false)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    render(<ScrollToTopButton />)
    scrollPageTo(1000)

    fireEvent.click(getButton()!)

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('moves keyboard focus to the target after the click, so it does not fall back to <body>', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const target = { current: document.createElement('h1') }
    target.current.tabIndex = -1
    document.body.append(target.current)
    render(<ScrollToTopButton focusTargetRef={target} />)
    scrollPageTo(1000)

    getButton()!.focus()
    fireEvent.click(getButton()!)

    expect(target.current).toHaveFocus()
    target.current.remove()
  })

  it('scrolls without animation when the user prefers reduced motion', () => {
    stubReducedMotion(true)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    render(<ScrollToTopButton />)
    scrollPageTo(1000)

    fireEvent.click(getButton()!)

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })

  it('is 70% opaque and fully opaque on hover', () => {
    render(<ScrollToTopButton />)
    scrollPageTo(1000)

    expect(getButton()).toHaveClass('opacity-70', 'hover:opacity-100')
  })

  describe('spin while the page scrolls', () => {
    const getBall = () => getButton()!.querySelector('svg')!

    it('spins counterclockwise while scrolling up and stops when scrolling stops', () => {
      vi.useFakeTimers()
      render(<ScrollToTopButton />)
      scrollPageTo(1000)
      expect(getBall()).toHaveAttribute('data-spin', 'clockwise')

      scrollPageTo(900)
      expect(getBall()).toHaveAttribute('data-spin', 'counterclockwise')
      expect(getBall()).toHaveClass('motion-safe:animate-spin', 'motion-safe:[animation-direction:reverse]')

      act(() => {
        vi.advanceTimersByTime(SCROLL_STOP_MS)
      })
      expect(getBall()).not.toHaveAttribute('data-spin')
      expect(getBall()).not.toHaveClass('motion-safe:animate-spin')
    })

    it('spins clockwise while scrolling down and stops when scrolling stops', () => {
      vi.useFakeTimers()
      render(<ScrollToTopButton />)
      scrollPageTo(900)
      expect(getBall()).toHaveAttribute('data-spin', 'clockwise')
      expect(getBall()).toHaveClass('motion-safe:animate-spin')
      expect(getBall()).not.toHaveClass('motion-safe:[animation-direction:reverse]')

      act(() => {
        vi.advanceTimersByTime(SCROLL_STOP_MS)
      })
      expect(getBall()).not.toHaveAttribute('data-spin')
      expect(getBall()).not.toHaveClass('motion-safe:animate-spin')
    })

    it('turns like a planet on hover, with the silhouette staying round', () => {
      vi.useFakeTimers()
      render(<ScrollToTopButton />)
      scrollPageTo(900)
      const getOrbit = () => getBall().querySelector('g')!

      // While the page scrolls, the scroll spin wins over the planet turn.
      expect(getOrbit()).not.toHaveClass(
        'motion-safe:group-hover:animate-[planet-spin_3s_linear_infinite]',
      )

      act(() => {
        vi.advanceTimersByTime(SCROLL_STOP_MS)
      })
      expect(getOrbit()).toHaveClass('motion-safe:group-hover:animate-[planet-spin_3s_linear_infinite]')
      // The ball itself never flips in the screen plane on hover.
      expect(getBall()).not.toHaveClass('motion-safe:animate-spin')
      // The static lighting overlay that makes the ball read as a sphere is there.
      expect(getBall().parentElement?.querySelectorAll('svg')).toHaveLength(2)
    })

    it('keeps spinning while scroll events keep coming', () => {
      vi.useFakeTimers()
      render(<ScrollToTopButton />)
      scrollPageTo(1000)

      scrollPageTo(900)
      act(() => {
        vi.advanceTimersByTime(SCROLL_STOP_MS - 50)
      })
      scrollPageTo(800)
      act(() => {
        vi.advanceTimersByTime(SCROLL_STOP_MS - 50)
      })

      expect(getBall()).toHaveAttribute('data-spin', 'counterclockwise')
    })

    it('switches from clockwise to counterclockwise when the direction changes', () => {
      vi.useFakeTimers()
      render(<ScrollToTopButton />)
      scrollPageTo(900)
      expect(getBall()).toHaveAttribute('data-spin', 'clockwise')

      scrollPageTo(1000)
      expect(getBall()).toHaveAttribute('data-spin', 'clockwise')

      scrollPageTo(950)
      expect(getBall()).toHaveAttribute('data-spin', 'counterclockwise')
      expect(getBall()).toHaveClass('motion-safe:[animation-direction:reverse]')
    })
  })
})

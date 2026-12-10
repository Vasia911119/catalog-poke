import { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Header } from './Header'

function renderHeader(onQueryChange = (_value: string) => {}, query = '') {
  const headingRef = createRef<HTMLHeadingElement>()
  render(<Header headingRef={headingRef} query={query} onQueryChange={onQueryChange} />)
  return { headingRef, header: screen.getByRole('banner') }
}

describe('Header', () => {
  it('groups the logo, the heading, the search field and the theme switcher', () => {
    const { headingRef, header } = renderHeader()

    const heading = screen.getByRole('heading', { level: 1, name: 'Каталог покемонів' })
    expect(header).toContainElement(heading)
    expect(header).toContainElement(screen.getByLabelText('Пошук за іменем'))
    expect(header).toContainElement(screen.getByRole('button', { name: 'Увімкнути темну тему' }))
    expect(headingRef.current).toBe(heading)
    expect(heading).toHaveAttribute('tabindex', '-1')
  })

  it('renders the Poké Ball logo as a decorative SVG', () => {
    const { header } = renderHeader()

    const logo = header.querySelector('svg')
    expect(logo).not.toBeNull()
    expect(logo).toHaveAttribute('aria-hidden', 'true')
  })

  it('shows the current query and reports changes', () => {
    const onQueryChange = vi.fn()
    const { header } = renderHeader(onQueryChange, 'pika')

    const input = screen.getByLabelText('Пошук за іменем') as HTMLInputElement
    expect(input).toHaveValue('pika')

    fireEvent.change(input, { target: { value: 'bulba' } })
    expect(onQueryChange).toHaveBeenCalledWith('bulba')
    expect(header).toContainElement(input)
  })

  it('has red colors for the header background and a white logo', () => {
    const { header } = renderHeader()

    expect(header.className).toContain('bg-red-600')
    expect(header.className).toContain('dark:bg-red-800')
    expect(header.className).toContain('border-red-700')
    expect(header.className).toContain('dark:border-red-900')

    const heading = screen.getByRole('heading', { level: 1, name: 'Каталог покемонів' })
    expect(heading.className).toContain('text-white')

    const logo = header.querySelector('svg')
    expect(logo?.innerHTML).toContain('fill-white')
    expect(logo?.innerHTML).toContain('stroke-white')
    expect(logo?.innerHTML).toContain('dark:fill-red-800')
  })
})

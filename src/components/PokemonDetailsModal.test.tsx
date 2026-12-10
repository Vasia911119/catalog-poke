import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Pokemon } from '../api/pokemon'
import { PokemonDetailsModal } from './PokemonDetailsModal'

const BULBASAUR: Pokemon = { id: 1, name: 'bulbasaur', ukName: 'Бульбазавр', imageUrl: 'img/1' }

const FULL_DETAILS = {
  height: 7,
  weight: 69,
  base_experience: 64,
  types: [
    { slot: 1, type: { name: 'grass' } },
    { slot: 2, type: { name: 'poison' } },
  ],
  abilities: [
    { ability: { name: 'overgrow' }, is_hidden: false },
    { ability: { name: 'solar-power' }, is_hidden: true },
  ],
  stats: [
    { base_stat: 45, stat: { name: 'hp' } },
    { base_stat: 65, stat: { name: 'special-attack' } },
  ],
}

/** Each call answers with the next response; the last one repeats. */
function stubFetch(...responses: (() => Response)[]) {
  let call = 0
  const fetchMock = vi.fn(() => Promise.resolve(responses[Math.min(call++, responses.length - 1)]()))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const ok = (body: unknown) => () => Response.json(body)
const fail = () => new Response('Server error', { status: 500 })

function renderModal(onClose = vi.fn()) {
  render(<PokemonDetailsModal pokemon={BULBASAUR} onClose={onClose} />)
  return onClose
}

describe('PokemonDetailsModal', () => {
  it('shows the header at once, the loader, then all details', async () => {
    stubFetch(ok(FULL_DETAILS))
    renderModal()

    const dialog = screen.getByRole('dialog', { name: 'Бульбазавр' })
    expect(dialog).toHaveTextContent('№ 1')
    expect(dialog).toHaveTextContent('Bulbasaur')
    expect(within(dialog).getByRole('status')).toHaveTextContent('Завантаження…')

    expect(await within(dialog).findByText("Трав'яний")).toBeInTheDocument()
    expect(within(dialog).getByText('Отруйний')).toBeInTheDocument()
    expect(dialog).toHaveTextContent('Зріст0,7 м')
    expect(dialog).toHaveTextContent('Вага6,9 кг')
    expect(dialog).toHaveTextContent('Базовий досвід64')
    expect(within(dialog).getByText('Overgrow')).toBeInTheDocument()
    expect(within(dialog).getByText('Solar power')).toHaveTextContent('Solar power (прихована)')
    expect(dialog).toHaveTextContent("Здоров'я45")
    expect(dialog).toHaveTextContent('Спец. атака65')
    expect(within(dialog).queryByRole('status')).not.toBeInTheDocument()
  })

  it('hides fields without data and never shows undefined, null or NaN', async () => {
    stubFetch(ok({ height: 3, weight: null, base_experience: null, types: [{ slot: 1, type: { name: 'electric' } }] }))
    renderModal()

    const dialog = screen.getByRole('dialog')
    expect(await within(dialog).findByText('Електричний')).toBeInTheDocument()
    expect(dialog).toHaveTextContent('Зріст0,3 м')
    expect(dialog).not.toHaveTextContent('Вага')
    expect(dialog).not.toHaveTextContent('Базовий досвід')
    expect(dialog).not.toHaveTextContent('Здібності')
    expect(dialog).not.toHaveTextContent('Базові характеристики')
    expect(dialog.textContent).not.toMatch(/undefined|null|NaN/)
    for (const element of dialog.querySelectorAll('dt, dd, li')) {
      expect(element.textContent?.trim()).not.toBe('')
    }
  })

  it('shows an unknown type by its English name', async () => {
    stubFetch(ok({ types: [{ slot: 1, type: { name: 'stellar' } }] }))
    renderModal()
    expect(await screen.findByText('Stellar')).toBeInTheDocument()
  })

  it('closes by the close button', () => {
    stubFetch(ok(FULL_DETAILS))
    const onClose = renderModal()
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes by the Escape key', () => {
    stubFetch(ok(FULL_DETAILS))
    const onClose = renderModal()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes by a click outside the panel, not by a click inside it', () => {
    stubFetch(ok(FULL_DETAILS))
    const onClose = renderModal()

    fireEvent.mouseDown(screen.getByRole('dialog'))
    fireEvent.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()

    // A press that starts in the panel and ends on the overlay (text selection) does not close.
    fireEvent.mouseDown(screen.getByRole('heading', { name: 'Бульбазавр' }))
    fireEvent.click(screen.getByTestId('modal-overlay'))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.mouseDown(screen.getByTestId('modal-overlay'))
    fireEvent.click(screen.getByTestId('modal-overlay'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('focuses the close button, locks page scroll and restores both on close', () => {
    stubFetch(ok(FULL_DETAILS))
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()

    const { unmount } = render(<PokemonDetailsModal pokemon={BULBASAUR} onClose={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Закрити' })).toHaveFocus()
    expect(document.body.style.overflow).toBe('hidden')

    unmount()
    expect(opener).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
    opener.remove()
  })

  it('shows an error with retry, and the details after a successful retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetchMock = stubFetch(fail, ok(FULL_DETAILS))
    renderModal()

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити дані покемона.')
    fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findByText("Трав'яний")).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

describe('PokemonDetailsModal keyboard and page', () => {
  it('keeps Tab inside the panel when focus has left it', async () => {
    stubFetch(ok(FULL_DETAILS))
    renderModal()
    await screen.findByText("Трав'яний")
    const close = screen.getByRole('button', { name: 'Закрити' })

    // In jsdom document.body.focus() keeps the current focus; blur() moves it to <body>.
    close.blur()
    expect(document.body).toHaveFocus()
    fireEvent.keyDown(document.body, { key: 'Tab' })
    expect(close).toHaveFocus()

    close.blur()
    fireEvent.keyDown(document.body, { key: 'Tab', shiftKey: true })
    expect(close).toHaveFocus()
  })

  it('moves focus to the panel when the retry button disappears, and Tab stays inside', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    // The first request fails; the retry never answers, so the loader stays.
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(fail())
        .mockReturnValue(new Promise<Response>(() => {})),
    )
    renderModal()

    const retry = await screen.findByRole('button', { name: 'Спробувати ще' })
    retry.focus()
    fireEvent.click(retry)

    expect(retry).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toHaveFocus()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Tab' })
    expect(screen.getByRole('button', { name: 'Закрити' })).toHaveFocus()
  })

  it('returns focus to returnFocusTo, not to the element focused at open', () => {
    stubFetch(ok(FULL_DETAILS))
    const card = document.createElement('button')
    document.body.append(card)

    const { unmount } = render(<PokemonDetailsModal pokemon={BULBASAUR} returnFocusTo={card} onClose={vi.fn()} />)
    unmount()

    expect(card).toHaveFocus()
    card.remove()
  })

  it('pads the page by the scrollbar width while scroll is locked', () => {
    stubFetch(ok(FULL_DETAILS))
    vi.stubGlobal('innerWidth', 1024)
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, value: 1007 })
    try {
      const { unmount } = render(<PokemonDetailsModal pokemon={BULBASAUR} onClose={vi.fn()} />)
      expect(document.body.style.paddingRight).toBe('17px')
      unmount()
      expect(document.body.style.paddingRight).toBe('')
    } finally {
      delete (document.documentElement as unknown as Record<string, unknown>).clientWidth
    }
  })

  it('does not close on Escape during IME composition or after another handler took it', () => {
    stubFetch(ok(FULL_DETAILS))
    const onClose = renderModal()

    fireEvent.keyDown(document, { key: 'Escape', isComposing: true })
    expect(onClose).not.toHaveBeenCalled()

    const takeEscape = (event: KeyboardEvent) => event.preventDefault()
    document.body.addEventListener('keydown', takeEscape)
    fireEvent.keyDown(document.body, { key: 'Escape' })
    document.body.removeEventListener('keydown', takeEscape)
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('makes the rest of the page inert while open and restores it on close', () => {
    stubFetch(ok(FULL_DETAILS))
    const alreadyInert = document.createElement('div')
    alreadyInert.setAttribute('inert', '')
    document.body.append(alreadyInert)

    const { container, unmount } = render(<PokemonDetailsModal pokemon={BULBASAUR} onClose={vi.fn()} />)
    const overlay = screen.getByTestId('modal-overlay')
    expect(overlay.parentElement).toBe(document.body)
    expect(overlay).not.toHaveAttribute('inert')
    expect(container).toHaveAttribute('inert')

    unmount()
    expect(container).not.toHaveAttribute('inert')
    expect(alreadyInert).toHaveAttribute('inert')
    alreadyInert.remove()
  })
})

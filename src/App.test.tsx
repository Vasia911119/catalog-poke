import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { API_URL } from './api/pokemon'

const NAMES = Array.from({ length: 20 }, (_, i) => `pokemon-${i + 1}`)
const ERROR_TEXT = 'Не вдалося завантажити покемонів. Спробуйте пізніше.'

function okResponse() {
  return Response.json({
    results: NAMES.map((name, i) => ({
      name,
      url: `https://pokeapi.co/api/v2/pokemon/${i + 1}/`,
    })),
  })
}

describe('App', () => {
  it('shows the loading indicator while the request is pending', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('shows 20 cards with an image and a name after success', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(okResponse()))
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    const cards = await screen.findAllByRole('listitem')
    expect(cards).toHaveLength(20)
    expect(fetchMock).toHaveBeenCalledWith(API_URL, expect.anything())

    const first = screen.getByRole('img', { name: 'Pokemon-1' })
    expect(first).toHaveAttribute(
      'src',
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
    )
    expect(screen.getByRole('heading', { name: 'Pokemon-20' })).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(20)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows a placeholder when a card image fails to load', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(okResponse())))
    render(<App />)

    const image = await screen.findByRole('img', { name: 'Pokemon-1' })
    fireEvent.error(image)

    expect(screen.queryByRole('img', { name: 'Pokemon-1' })).not.toBeInTheDocument()
    expect(screen.getByText('Зображення недоступне')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Pokemon-1' })).toBeInTheDocument()
  })

  it('shows the error message and logs the cause when the request fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const cause = new TypeError('Failed to fetch')
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(cause)))
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(errorSpy).toHaveBeenCalledWith(expect.any(String), cause)
  })

  it('shows the error message when the response is not ok', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('Server error', { status: 500 }))))
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT)
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('shows an empty-state message when the list is empty', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(Response.json({ results: [] }))))
    render(<App />)

    expect(await screen.findByText('Покемонів не знайдено.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

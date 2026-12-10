import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { API_URL, getDetailsUrl, getImageUrl, getPageUrl } from './api/pokemon'
import { TYPE_LIST_REQUEST_URL, TYPE_LIST_URL } from './api/pokemonTypes'
import { TYPE_NAMES } from './data/ukrainianTerms'

const makeNames = (count: number) => Array.from({ length: count }, (_, i) => `pokemon-${i + 1}`)
const NAMES = makeNames(20)
const ERROR_TEXT = 'Не вдалося завантажити покемонів.'
const NOT_FOUND_TEXT = 'Покемонів за даним іменем не знайдено.'

/** A name, or a name with its own ID; `id: null` gives a URL without an ID, which the app skips. */
type Entry = string | { name: string; id: number | null }

type ApiOptions = {
  /** Offsets of pages that fail with status 500 (each fails once). Offset 0 is the first page. */
  failPagesOnce?: number[]
  /** The full-list request fails with status 500 this many times before it works. */
  failFullTimes?: number
  /** Pokémon type name → IDs of Pokémon attached to that type. */
  typePokemon?: Record<string, number[]>
}

/**
 * A fake PokeAPI list endpoint: answers `limit` and `offset` like the real one, with `next`.
 * IDs are the 1-based position in `entries`, unless an entry gives its own.
 */
function stubApi(entries: Entry[], { failPagesOnce = [], failFullTimes = 0, typePokemon = {} }: ApiOptions = {}) {
  const all = entries.map((e, i) => (typeof e === 'string' ? { name: e, id: i + 1 } : e))
  const failing = new Set(failPagesOnce)
  let fullFailures = 0
  const fetchMock = vi.fn((input: string) => {
    if (input === TYPE_LIST_REQUEST_URL) {
      return Promise.resolve(
        Response.json({
          results: Object.keys(typePokemon).map((name) => ({ name, url: `${TYPE_LIST_URL}/${name}` })),
        }),
      )
    }
    if (input.startsWith(`${TYPE_LIST_URL}/`)) {
      const typeName = input.slice(TYPE_LIST_URL.length + 1).replace(/\/$/, '').split('/')[0]
      const ids = typePokemon[typeName] ?? []
      return Promise.resolve(
        Response.json({
          pokemon: ids.map((id) => ({
            slot: 1,
            pokemon: {
              name: all.find((pokemon) => pokemon.id === id)?.name ?? `pokemon-${id}`,
              url: `https://pokeapi.co/api/v2/pokemon/${id}/`,
            },
          })),
        }),
      )
    }

    const url = new URL(input)
    const limit = Number(url.searchParams.get('limit'))
    const offset = Number(url.searchParams.get('offset') ?? 0)
    const isFull = input === API_URL
    if ((isFull && fullFailures++ < failFullTimes) || (!isFull && failing.delete(offset))) {
      return Promise.resolve(new Response('Server error', { status: 500 }))
    }
    const slice = all.slice(offset, offset + limit)
    return Promise.resolve(
      Response.json({
        next: offset + limit < all.length ? 'next-page' : null,
        results: slice.map(({ name, id }) => ({
          name,
          url: id === null ? 'https://pokeapi.co/api/v2/pokemon/broken/' : `https://pokeapi.co/api/v2/pokemon/${id}/`,
        })),
      }),
    )
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function isTypeRequest(url: string): boolean {
  return url === TYPE_LIST_REQUEST_URL || url.startsWith(`${TYPE_LIST_URL}/`)
}

const requestedUrls = (fetchMock: ReturnType<typeof stubApi>) =>
  fetchMock.mock.calls.map(([url]) => url).filter((url) => !isTypeRequest(url))

// jsdom has no IntersectionObserver. This fake lets a test say "the trigger is on screen".
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = []
  disconnected = false
  private callback: IntersectionObserverCallback
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    FakeIntersectionObserver.instances.push(this)
  }
  observe() {}
  unobserve() {}
  takeRecords() {
    return []
  }
  disconnect() {
    this.disconnected = true
  }
  trigger() {
    this.callback(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    )
  }
}

/**
 * Simulates scrolling to the bottom: the live load-more trigger comes into view.
 * Waits for the observer: the trigger creates it in an effect, which can run after the cards appear.
 */
async function scrollToBottom() {
  const live = await waitFor(() => {
    const observers = FakeIntersectionObserver.instances.filter((o) => !o.disconnected)
    expect(observers).toHaveLength(1)
    return observers
  })
  act(() => live[0].trigger())
}

/** Waits until the page shows exactly `count` cards. */
async function expectCards(count: number) {
  await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(count))
}

/** English names from rendered cards, in DOM order. */
function renderedPokemonNames(): string[] {
  return screen.queryAllByRole('listitem').map((item) => item.querySelector('p')?.textContent ?? '')
}

async function expectRenderedNames(names: string[]) {
  await waitFor(() => expect(renderedPokemonNames()).toEqual(names))
}

function search(value: string) {
  fireEvent.change(screen.getByLabelText('Пошук за іменем'), { target: { value } })
}

beforeEach(() => {
  FakeIntersectionObserver.instances = []
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
})

describe('App', () => {
  it('shows the loading indicator while the request is pending', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('loads only the first page and shows 20 cards with an image and a name', async () => {
    const fetchMock = stubApi(makeNames(45))
    render(<App />)

    const cards = await screen.findAllByRole('listitem')
    expect(cards).toHaveLength(20)
    expect(requestedUrls(fetchMock)).toEqual([getPageUrl(0)])

    const first = screen.getByRole('img', { name: 'Покемон-1' })
    expect(first).toHaveAttribute(
      'src',
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
    )
    expect(screen.getByRole('heading', { name: 'Покемон-20' })).toBeInTheDocument()
    expect(screen.getByText('Pokemon-20')).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(20)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows a placeholder when a card image fails to load and there is no fallback', async () => {
    stubApi(NAMES)
    render(<App />)

    const image = await screen.findByRole('img', { name: 'Покемон-1' })
    fireEvent.error(image)

    expect(screen.queryByRole('img', { name: 'Покемон-1' })).not.toBeInTheDocument()
    expect(screen.getByText('Зображення недоступне')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Покемон-1' })).toBeInTheDocument()
  })

  it('uses the image of the nearest earlier entry with the same base name when a form has none', async () => {
    stubApi([
      { name: 'pikachu', id: 25 },
      { name: 'raichu', id: 26 },
      { name: 'pikachu-rock-star', id: 10080 },
      { name: 'pikachu-belle', id: 10081 },
    ])
    render(<App />)

    const belle = await screen.findByRole('img', { name: 'Пікачу-белле' })
    expect(belle).toHaveAttribute('src', getImageUrl(10081))

    fireEvent.error(belle)
    expect(screen.getByRole('img', { name: 'Пікачу-белле' })).toHaveAttribute('src', getImageUrl(10080))

    fireEvent.error(screen.getByRole('img', { name: 'Пікачу-белле' }))
    expect(screen.getByRole('img', { name: 'Пікачу-белле' })).toHaveAttribute('src', getImageUrl(25))

    fireEvent.error(screen.getByRole('img', { name: 'Пікачу-белле' }))
    expect(screen.queryByRole('img', { name: 'Пікачу-белле' })).not.toBeInTheDocument()
    expect(screen.getByText('Зображення недоступне')).toBeInTheDocument()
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

  it('loads the first page again when the user clicks retry after an error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetchMock = stubApi(makeNames(45), { failPagesOnce: [0] })
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT)
    fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще' }))

    await expectCards(20)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Пошук за іменем')).toBeInTheDocument()
    expect(requestedUrls(fetchMock)).toEqual([getPageUrl(0), getPageUrl(0)])
  })

  it('shows the header with the heading, search and theme switcher while the list is loading', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})))
    render(<App />)
    // Outside <main>, so the <header> gets the "banner" role.
    const header = screen.getByRole('banner')
    const heading = screen.getByRole('heading', { level: 1, name: 'Каталог покемонів' })
    expect(header).toContainElement(heading)
    expect(header).toContainElement(screen.getByLabelText('Пошук за іменем'))
    expect(header).toContainElement(screen.getByRole('button', { name: 'Увімкнути темну тему' }))
    // The Poké Ball logo.
    expect(header.querySelector('svg')).not.toBeNull()
    // The scroll-to-top button still moves focus to the heading.
    expect(heading).toHaveAttribute('tabindex', '-1')
  })

  it('keeps the search field in the header when the list fails to load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))))
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT)
    expect(screen.getByRole('banner')).toContainElement(screen.getByLabelText('Пошук за іменем'))
  })

  it('shows an empty-state message when the list is empty', async () => {
    stubApi([])
    render(<App />)

    expect(await screen.findByText('Покемонів не знайдено.')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  describe('search by name', () => {
    // 25 entries: the last ones are outside the first page.
    const MANY = [...NAMES, 'pokemon-21', 'pokemon-22', 'pokemon-23', 'pokemon-24', 'pikachu']

    async function renderWithList(entries: Entry[] = MANY, options?: ApiOptions) {
      const fetchMock = stubApi(entries, options)
      render(<App />)
      await screen.findAllByRole('listitem')
      return fetchMock
    }

    it('does not load the full list until the user searches', async () => {
      const fetchMock = await renderWithList()

      expect(screen.getAllByRole('listitem')).toHaveLength(20)
      expect(screen.queryByRole('heading', { name: 'Пікачу' })).not.toBeInTheDocument()
      expect(requestedUrls(fetchMock)).not.toContain(API_URL)
    })

    it('loads the full list once and finds a Pokémon outside the first page', async () => {
      const fetchMock = await renderWithList()
      search('pikachu')

      expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')
      expect(await screen.findByRole('heading', { name: 'Пікачу' })).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(1)

      search('pika')
      search('')
      search('pikachu')
      expect(requestedUrls(fetchMock).filter((url) => url === API_URL)).toHaveLength(1)
    })

    it('ignores case and leading and trailing spaces', async () => {
      await renderWithList()
      search('  POKEMON-2 ')

      // pokemon-2 and pokemon-20 .. pokemon-24
      await expectCards(6)
      expect(screen.getByRole('heading', { name: 'Покемон-2' })).toBeInTheDocument()
    })

    it('treats a space in the query like a hyphen in the name', async () => {
      await renderWithList([...NAMES, 'mr-mime'])
      search('mr mime')

      expect(await screen.findByRole('heading', { name: 'Містер Майм' })).toBeInTheDocument()
    })

    it('finds a Pokémon by its Ukrainian name', async () => {
      await renderWithList()
      search('пікач')

      expect(await screen.findByRole('heading', { name: 'Пікачу' })).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(1)
      expect(screen.getByText('Pikachu')).toBeInTheDocument()
    })

    it('shows a message when no Pokémon matches', async () => {
      await renderWithList()
      search('zzzz')

      expect(await screen.findByText(NOT_FOUND_TEXT)).toBeInTheDocument()
      expect(screen.queryByRole('list')).not.toBeInTheDocument()
      expect(screen.getByLabelText('Пошук за іменем')).toHaveValue('zzzz')
    })

    it('shows the loaded pages again when the query is cleared', async () => {
      await renderWithList()
      search('zzzz')
      await screen.findByText(NOT_FOUND_TEXT)
      search('')

      expect(screen.getAllByRole('listitem')).toHaveLength(20)
      expect(screen.queryByText(NOT_FOUND_TEXT)).not.toBeInTheDocument()
    })

    it('shows a retry message when the full list fails, and retries on click', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      await renderWithList(MANY, { failFullTimes: 1 })
      search('pikachu')

      expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити список для пошуку.')
      fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще' }))

      expect(await screen.findByRole('heading', { name: 'Пікачу' })).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  describe('type filters', () => {
    const TYPE_POKEMON = {
      fire: [6],
      flying: [6],
      grass: [1],
      poison: [1],
      electric: [25],
      water: [7],
    }

    async function renderWithTypes(entries: Entry[], typePokemon: Record<string, number[]> = TYPE_POKEMON) {
      const fetchMock = stubApi(entries, { typePokemon })
      render(<App />)
      await screen.findByRole('navigation', { name: 'Фільтр за типом' })
      await screen.findAllByRole('listitem')
      return fetchMock
    }

    it('renders «Усі» and every non-empty type before the cards, without placeholder types', async () => {
      await renderWithTypes([{ name: 'charizard', id: 6 }], { fire: [6], stellar: [], unknown: [], shadow: [] })
      const nav = screen.getByRole('navigation', { name: 'Фільтр за типом' })
      const firstCard = screen.getAllByRole('listitem')[0]
      const buttons = within(nav).getAllByRole('button')

      expect(buttons.map((button) => button.textContent)).toEqual(['Усі', TYPE_NAMES.fire])
      expect(nav.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('shows only Pokémon attached to the selected type; multi-type Pokémon appears in each match', async () => {
      await renderWithTypes([
        { name: 'charizard', id: 6 },
        { name: 'bulbasaur', id: 1 },
        { name: 'pikachu', id: 25 },
        { name: 'squirtle', id: 7 },
      ])

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.fire }))
      await expectRenderedNames(['Charizard'])
      expect(screen.queryByText('Bulbasaur')).not.toBeInTheDocument()
      expect(screen.queryByText('Pikachu')).not.toBeInTheDocument()
      expect(screen.queryByText('Squirtle')).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.flying }))
      await expectRenderedNames(['Charizard'])

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.grass }))
      await expectRenderedNames(['Bulbasaur'])

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.poison }))
      await expectRenderedNames(['Bulbasaur'])

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.electric }))
      await expectRenderedNames(['Pikachu'])
    })

    it('resets to all Pokémon when «Усі» is selected', async () => {
      await renderWithTypes([
        { name: 'charizard', id: 6 },
        { name: 'bulbasaur', id: 1 },
        { name: 'pikachu', id: 25 },
      ])

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.fire }))
      await expectRenderedNames(['Charizard'])
      fireEvent.click(screen.getByRole('button', { name: 'Усі' }))

      await expectRenderedNames(['Charizard', 'Bulbasaur', 'Pikachu'])
    })

    it('combines a type filter with name search instead of widening results', async () => {
      await renderWithTypes([
        { name: 'charizard', id: 6 },
        { name: 'bulbasaur', id: 1 },
        { name: 'pikachu', id: 25 },
      ])

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.fire }))
      await expectRenderedNames(['Charizard'])
      search('pikachu')
      await screen.findByText('Покемонів за даним іменем не знайдено.')
      expect(renderedPokemonNames()).toEqual([])

      search('charizard')
      await expectRenderedNames(['Charizard'])
      expect(screen.queryByText('Bulbasaur')).not.toBeInTheDocument()
    })

    it('filters the whole Pokémon list, not only the first loaded page', async () => {
      await renderWithTypes([...makeNames(24), 'pikachu'], { electric: [25] })

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.electric }))
      await expectRenderedNames(['Pikachu'])
    })

    it('shows a no-match message when name and type filters have no shared Pokémon', async () => {
      await renderWithTypes([{ name: 'charizard', id: 6 }], { fire: [6] })
      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.fire }))
      await expectRenderedNames(['Charizard'])

      search('zzzz')
      await screen.findByText('Покемонів за даним іменем не знайдено.')
    })

    it('shows a type catalog error and retries it', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const listMock = stubApi(NAMES)
      let failed = true
      const fetchMock = vi.fn((input: string) => {
        if (input === TYPE_LIST_REQUEST_URL) {
          return Promise.resolve(
            failed ? new Response('Server error', { status: 500 }) : Response.json({ results: [] }),
          )
        }
        return listMock(input)
      })
      vi.stubGlobal('fetch', fetchMock)
      render(<App />)

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent('Не вдалося завантажити типи покемонів.')
      failed = false
      fireEvent.click(within(alert).getByRole('button', { name: 'Спробувати ще' }))

      expect(await screen.findByRole('navigation', { name: 'Фільтр за типом' })).toBeInTheDocument()
      expect(screen.queryByText('Не вдалося завантажити типи покемонів.')).not.toBeInTheDocument()
    })

    it('resets infinite-scroll results to the first page when the type changes', async () => {
      const fireIds = Array.from({ length: 30 }, (_, i) => i + 1)
      const waterIds = Array.from({ length: 25 }, (_, i) => i + 21)
      await renderWithTypes(makeNames(45), { fire: fireIds, water: waterIds })

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.fire }))
      await expectCards(20)
      await scrollToBottom()
      await expectCards(30)

      fireEvent.click(screen.getByRole('button', { name: TYPE_NAMES.water }))
      await expectCards(20)
    })
  })

  describe('loading more on scroll', () => {
    async function renderWithCount(count: number, options?: ApiOptions) {
      const fetchMock = stubApi(makeNames(count), options)
      render(<App />)
      await screen.findAllByRole('listitem')
      return fetchMock
    }

    it('loads the next page from the API each time the bottom is reached', async () => {
      const fetchMock = await renderWithCount(45)
      expect(screen.getAllByRole('listitem')).toHaveLength(20)

      await scrollToBottom()
      await expectCards(40)

      await scrollToBottom()
      await expectCards(45)
      expect(screen.queryByTestId('load-more-trigger')).not.toBeInTheDocument()
      expect(requestedUrls(fetchMock)).toEqual([getPageUrl(0), getPageUrl(20), getPageUrl(40)])
    })

    it('asks for the next page after skipped entries, without repeating a card', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      const entries: Entry[] = makeNames(45)
      entries[25] = { name: 'broken', id: null }
      const fetchMock = stubApi(entries)
      render(<App />)
      await screen.findAllByRole('listitem')

      await scrollToBottom()
      await expectCards(39)
      await scrollToBottom()
      await expectCards(44)

      expect(requestedUrls(fetchMock)).toEqual([getPageUrl(0), getPageUrl(20), getPageUrl(40)])
      const names = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
      expect(new Set(names).size).toBe(names.length)
    })

    it('keeps loading when every entry of a page is skipped', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      const entries: Entry[] = makeNames(45).map((name, i) => (i >= 20 && i < 40 ? { name, id: null } : name))
      const fetchMock = stubApi(entries)
      render(<App />)
      await screen.findAllByRole('listitem')

      await scrollToBottom()
      await waitFor(() => expect(requestedUrls(fetchMock)).toContain(getPageUrl(20)))
      await scrollToBottom()
      await expectCards(25)
      expect(requestedUrls(fetchMock)).toEqual([getPageUrl(0), getPageUrl(20), getPageUrl(40)])
    })

    it('has no trigger when the API has no next page', async () => {
      await renderWithCount(20)

      expect(screen.queryByTestId('load-more-trigger')).not.toBeInTheDocument()
    })

    it('shows a retry message when a next page fails, and loads it on click', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      const fetchMock = await renderWithCount(45, { failPagesOnce: [20] })

      await scrollToBottom()
      expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити більше покемонів.')
      expect(screen.getAllByRole('listitem')).toHaveLength(20)

      fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще' }))
      await expectCards(40)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(requestedUrls(fetchMock).filter((url) => url === getPageUrl(20))).toHaveLength(2)
    })

    it('shows search results 20 at a time and starts again from 20 on a new query', async () => {
      await renderWithCount(45)

      search('pokemon')
      await expectCards(20)

      await scrollToBottom()
      await expectCards(40)

      search('pokemon-')
      await expectCards(20)
    })
  })
})

describe('App details modal', () => {
  it('opens the details of a clicked card and returns focus to it on close', async () => {
    const listMock = stubApi(NAMES)
    const fetchMock = vi.fn((input: string) =>
      input === getDetailsUrl(3)
        ? Promise.resolve(Response.json({ height: 10, types: [{ slot: 1, type: { name: 'water' } }] }))
        : listMock(input),
    )
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    const card = await screen.findByRole('button', { name: 'Покемон-3' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    // No card.focus() first: Safari does not focus a button on a mouse click either.
    fireEvent.click(card)

    const dialog = screen.getByRole('dialog', { name: 'Покемон-3' })
    expect(dialog).toHaveTextContent('№ 3')
    expect(await within(dialog).findByText('Водяний')).toBeInTheDocument()
    expect(dialog).toHaveTextContent('Зріст1 м')
    expect(fetchMock.mock.calls.map(([url]) => url)).toContain(getDetailsUrl(3))

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(card).toHaveFocus()
  })
})

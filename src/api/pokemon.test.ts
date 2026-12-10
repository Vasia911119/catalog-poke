import { describe, expect, it, vi } from 'vitest'
import {
  fetchPokemonDetails,
  fetchPokemonList,
  fetchPokemonPage,
  filterPokemonByName,
  getBaseName,
  getDetailsUrl,
  getFallbackImageUrls,
  getIdFromUrl,
  getImageUrl,
  getPageUrl,
  type Pokemon,
} from './pokemon'

describe('getIdFromUrl', () => {
  it('reads the ID from a URL with a trailing slash', () => {
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon/25/')).toBe(25)
  })

  it('reads the ID from a URL without a trailing slash', () => {
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon/1')).toBe(1)
  })

  it('returns null when the URL has no ID', () => {
    expect(getIdFromUrl('https://pokeapi.co/api/v2/pokemon/')).toBeNull()
  })
})

describe('getImageUrl', () => {
  it('builds the official artwork URL', () => {
    expect(getImageUrl(25)).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
    )
  })
})

describe('fetchPokemonList', () => {
  it('skips entries whose URL has no ID and keeps the rest', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            results: [
              { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
              { name: 'broken', url: 'https://pokeapi.co/api/v2/pokemon/25?x=1' },
              { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
            ],
          }),
        ),
      ),
    )

    const list = await fetchPokemonList()

    expect(list.map((p) => p.name)).toEqual(['bulbasaur', 'ivysaur'])
    expect(console.warn).toHaveBeenCalledOnce()
  })

  it('skips malformed entries instead of failing the whole list', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            results: [
              null,
              { name: 'no-url' },
              { name: 42, url: 'https://pokeapi.co/api/v2/pokemon/3/' },
              { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
            ],
          }),
        ),
      ),
    )

    const list = await fetchPokemonList()

    expect(list.map((p) => p.name)).toEqual(['ivysaur'])
    expect(console.warn).toHaveBeenCalledTimes(3)
  })

  it('fills the Ukrainian name of each Pokémon', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            results: [
              { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
              { name: 'lucario', url: 'https://pokeapi.co/api/v2/pokemon/448/' },
            ],
          }),
        ),
      ),
    )

    const list = await fetchPokemonList()

    expect(list.map((p) => p.ukName)).toEqual(['Бульбазавр', 'Лукаріо'])
  })

  it('rejects when the request takes longer than the timeout', async () => {
    stubHangingFetch()

    await expect(fetchPokemonList(undefined, 20)).rejects.toThrow()
  })

  it('rejects on timeout when the caller also passes a signal', async () => {
    stubHangingFetch()

    await expect(fetchPokemonList(new AbortController().signal, 20)).rejects.toMatchObject({
      name: 'TimeoutError',
    })
  })

  it('aborts the request when the caller aborts its signal', async () => {
    stubHangingFetch()
    const caller = new AbortController()

    const request = fetchPokemonList(caller.signal, 10_000)
    caller.abort()

    await expect(request).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('works in browsers without AbortSignal.any', async () => {
    const original = Object.getOwnPropertyDescriptor(AbortSignal, 'any')
    Object.defineProperty(AbortSignal, 'any', { value: undefined, configurable: true })
    try {
      vi.stubGlobal(
        'fetch',
        vi.fn(() =>
          Promise.resolve(
            Response.json({
              results: [{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' }],
            }),
          ),
        ),
      )

      const list = await fetchPokemonList(new AbortController().signal)

      expect(list.map((p) => p.name)).toEqual(['bulbasaur'])
    } finally {
      if (original) Object.defineProperty(AbortSignal, 'any', original)
    }
  })

  it('rejects with a clear message when the response has no results array', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(Response.json({}))))

    await expect(fetchPokemonList()).rejects.toThrow('"results" is not an array')
  })
})

describe('filterPokemonByName', () => {
  const LIST: Pokemon[] = [
    { id: 1, name: 'bulbasaur', ukName: 'Бульбазавр', imageUrl: '' },
    { id: 2, name: 'ivysaur', ukName: 'Івізавр', imageUrl: '' },
    { id: 25, name: 'pikachu', ukName: 'Пікачу', imageUrl: '' },
  ]
  const names = (list: Pokemon[]) => list.map((p) => p.name)

  it('returns the whole list for an empty or blank query', () => {
    expect(filterPokemonByName(LIST, '')).toBe(LIST)
    expect(filterPokemonByName(LIST, '   ')).toBe(LIST)
  })

  it('matches a part of the English name', () => {
    expect(names(filterPokemonByName(LIST, 'saur'))).toEqual(['bulbasaur', 'ivysaur'])
  })

  it('ignores case and leading and trailing spaces', () => {
    expect(names(filterPokemonByName(LIST, '  PIKA '))).toEqual(['pikachu'])
  })

  it('matches a part of the Ukrainian name in any case', () => {
    expect(names(filterPokemonByName(LIST, 'завр'))).toEqual(['bulbasaur', 'ivysaur'])
    expect(names(filterPokemonByName(LIST, 'ПІКАЧУ'))).toEqual(['pikachu'])
  })

  it('returns an empty list when nothing matches', () => {
    expect(filterPokemonByName(LIST, 'zzzz')).toEqual([])
  })

  it('treats spaces and hyphens as the same character', () => {
    const list: Pokemon[] = [
      { id: 122, name: 'mr-mime', ukName: 'Містер Майм', imageUrl: '' },
      { id: 10168, name: 'mr-mime-galar', ukName: 'Містер Майм-галар', imageUrl: '' },
    ]
    const names = (result: Pokemon[]) => result.map((p) => p.name)

    expect(names(filterPokemonByName(list, 'mr mime'))).toEqual(['mr-mime', 'mr-mime-galar'])
    expect(names(filterPokemonByName(list, 'MR  MIME GALAR'))).toEqual(['mr-mime-galar'])
    expect(names(filterPokemonByName(list, 'містер майм галар'))).toEqual(['mr-mime-galar'])
    expect(names(filterPokemonByName(list, 'містер-майм'))).toEqual(['mr-mime', 'mr-mime-galar'])
  })
})

describe('fetchPokemonPage', () => {
  it('requests one page by offset and reads hasMore from "next"', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(
        Response.json({
          next: 'https://pokeapi.co/api/v2/pokemon?offset=40&limit=20',
          results: [{ name: 'raichu', url: 'https://pokeapi.co/api/v2/pokemon/26/' }],
        }),
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const page = await fetchPokemonPage(20)

    expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon?limit=20&offset=20', expect.anything())
    expect(getPageUrl(20)).toBe('https://pokeapi.co/api/v2/pokemon?limit=20&offset=20')
    expect(page.items.map((p) => p.name)).toEqual(['raichu'])
    expect(page.hasMore).toBe(true)
  })

  it('has no more pages when "next" is null', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(Response.json({ next: null, results: [] }))))

    expect((await fetchPokemonPage(1340)).hasMore).toBe(false)
  })
})

describe('getBaseName', () => {
  const names = new Set(['pikachu', 'mr-mime', 'nidoran-f'])

  it('returns the longest hyphen-separated prefix that is another name', () => {
    expect(getBaseName('pikachu-rock-star', names)).toBe('pikachu')
    expect(getBaseName('mr-mime-galar', names)).toBe('mr-mime')
  })

  it('returns the name itself when no prefix is a name', () => {
    expect(getBaseName('pikachu', names)).toBe('pikachu')
    expect(getBaseName('mr-rime', names)).toBe('mr-rime')
    expect(getBaseName('nidoran-f', names)).toBe('nidoran-f')
  })
})

describe('getFallbackImageUrls', () => {
  const pokemon = (id: number, name: string): Pokemon => ({ id, name, ukName: name, imageUrl: `img/${id}` })

  it('lists the images of earlier entries with the same base name, nearest first', () => {
    const fallbacks = getFallbackImageUrls([
      pokemon(25, 'pikachu'),
      pokemon(26, 'raichu'),
      pokemon(10080, 'pikachu-rock-star'),
      pokemon(10100, 'raichu-alola'),
      pokemon(10081, 'pikachu-belle'),
    ])

    expect(fallbacks.get(25)).toEqual([])
    expect(fallbacks.get(10080)).toEqual(['img/25'])
    expect(fallbacks.get(10081)).toEqual(['img/10080', 'img/25'])
    expect(fallbacks.get(10100)).toEqual(['img/26'])
  })

  it('gives no fallback to a form whose base is not in the list', () => {
    const fallbacks = getFallbackImageUrls([pokemon(10080, 'pikachu-rock-star')])

    expect(fallbacks.get(10080)).toEqual([])
  })
})

function stubHangingFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
        }),
    ),
  )
}

describe('fetchPokemonDetails', () => {
  const stubResponse = (body: unknown, status = 200) => {
    const fetchMock = vi.fn((_url: string) => Promise.resolve(Response.json(body, { status })))
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  it('requests /pokemon/{id} and converts units, sorts types by slot', async () => {
    const fetchMock = stubResponse({
      height: 7,
      weight: 69,
      base_experience: 64,
      types: [
        { slot: 2, type: { name: 'poison' } },
        { slot: 1, type: { name: 'grass' } },
      ],
      abilities: [
        { ability: { name: 'overgrow' }, is_hidden: false },
        { ability: { name: 'chlorophyll' }, is_hidden: true },
      ],
      stats: [
        { base_stat: 45, stat: { name: 'hp' } },
        { base_stat: 49, stat: { name: 'attack' } },
      ],
    })

    const details = await fetchPokemonDetails(1)

    expect(fetchMock.mock.calls[0][0]).toBe(getDetailsUrl(1))
    expect(getDetailsUrl(1)).toBe('https://pokeapi.co/api/v2/pokemon/1')
    expect(details).toEqual({
      id: 1,
      types: ['grass', 'poison'],
      heightM: 0.7,
      weightKg: 6.9,
      baseExperience: 64,
      abilities: [
        { name: 'overgrow', hidden: false },
        { name: 'chlorophyll', hidden: true },
      ],
      stats: [
        { name: 'hp', value: 45 },
        { name: 'attack', value: 49 },
      ],
    })
  })

  it('turns missing, null and non-positive values into null and missing arrays into empty ones', async () => {
    stubResponse({ height: 0, weight: 'heavy', base_experience: null })

    expect(await fetchPokemonDetails(10081)).toEqual({
      id: 10081,
      types: [],
      heightM: null,
      weightKg: null,
      baseExperience: null,
      abilities: [],
      stats: [],
    })
  })

  it('drops entries without a name or without a numeric stat', async () => {
    stubResponse({
      types: [{ slot: 1, type: null }, { slot: 2, type: { name: '' } }, { slot: 3, type: { name: 'fire' } }],
      abilities: [{ ability: {} }, null, { ability: { name: 'blaze' } }],
      stats: [{ base_stat: null, stat: { name: 'hp' } }, { base_stat: 52, stat: {} }, { base_stat: 65, stat: { name: 'speed' } }],
    })

    const details = await fetchPokemonDetails(4)

    expect(details.types).toEqual(['fire'])
    expect(details.abilities).toEqual([{ name: 'blaze', hidden: false }])
    expect(details.stats).toEqual([{ name: 'speed', value: 65 }])
  })

  it('rejects when the response is not ok', async () => {
    stubResponse({}, 404)
    await expect(fetchPokemonDetails(1)).rejects.toThrow('status 404')
  })

  it('rejects when the response is not an object', async () => {
    stubResponse(null)
    await expect(fetchPokemonDetails(1)).rejects.toThrow('not an object')
  })
})

describe('fetchPokemonDetails duplicates', () => {
  it('keeps each type, ability and stat name once (they are list keys), the first one wins', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            types: [
              { slot: 1, type: { name: 'fire' } },
              { slot: 2, type: { name: 'fire' } },
            ],
            abilities: [
              { ability: { name: 'blaze' }, is_hidden: false },
              { ability: { name: 'blaze' }, is_hidden: true },
            ],
            stats: [
              { base_stat: 39, stat: { name: 'hp' } },
              { base_stat: 99, stat: { name: 'hp' } },
            ],
          }),
        ),
      ),
    )

    const details = await fetchPokemonDetails(4)

    expect(details.types).toEqual(['fire'])
    expect(details.abilities).toEqual([{ name: 'blaze', hidden: false }])
    expect(details.stats).toEqual([{ name: 'hp', value: 39 }])
  })
})

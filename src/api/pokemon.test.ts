import { describe, expect, it, vi } from 'vitest'
import { fetchPokemonList, getIdFromUrl, getImageUrl } from './pokemon'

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

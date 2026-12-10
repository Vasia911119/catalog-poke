import { describe, expect, it, vi } from 'vitest'
import { fetchPokemonTypeCatalog, TYPE_LIST_REQUEST_URL, TYPE_LIST_URL } from './pokemonTypes'

const POKEMON_URL = 'https://pokeapi.co/api/v2/pokemon'

function typeResource(name: string) {
  return { name, url: `${TYPE_LIST_URL}/${name}` }
}

function pokemonEntry(id: number, name: string, slot = 1) {
  return { slot, pokemon: { name, url: `${POKEMON_URL}/${id}/` } }
}

function stubTypeFetch(resources: unknown[], details: Record<string, unknown>) {
  const fetchMock = vi.fn((input: string) => {
    if (input === TYPE_LIST_REQUEST_URL) return Promise.resolve(Response.json({ results: resources }))
    if (input.startsWith(`${TYPE_LIST_URL}/`)) {
      const name = input.slice(TYPE_LIST_URL.length + 1).replace(/\/$/, '').split('/')[0]
      return Promise.resolve(Response.json(details[name] ?? { pokemon: [] }))
    }
    return Promise.reject(new Error(`Unexpected request: ${input}`))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('fetchPokemonTypeCatalog', () => {
  it('requests the full type list and returns every non-empty type in PokeAPI order', async () => {
    const fetchMock = stubTypeFetch(
      [
        typeResource('fire'),
        typeResource('water'),
        typeResource('grass'),
        typeResource('poison'),
        typeResource('flying'),
        typeResource('stellar'),
        typeResource('unknown'),
        typeResource('shadow'),
        null,
        { name: 'malformed' },
        { name: 3, url: `${TYPE_LIST_URL}/malformed-number` },
        { name: 'malformed-url', url: 3 },
      ],
      {
        fire: { pokemon: [pokemonEntry(4, 'charmander')] },
        water: { pokemon: [pokemonEntry(7, 'squirtle')] },
        grass: { pokemon: [pokemonEntry(1, 'bulbasaur')] },
        poison: { pokemon: [pokemonEntry(1, 'bulbasaur', 2)] },
        flying: { pokemon: [pokemonEntry(6, 'charizard', 2)] },
        stellar: { pokemon: [] },
        unknown: { pokemon: [] },
        shadow: { pokemon: [] },
      },
    )

    const result = await fetchPokemonTypeCatalog()

    expect(result.types).toEqual(['fire', 'water', 'grass', 'poison', 'flying'])
    expect(result.pokemonTypes.get(1)).toEqual(new Set(['grass', 'poison']))
    expect(result.pokemonTypes.get(4)).toEqual(new Set(['fire']))
    expect(result.pokemonTypes.get(6)).toEqual(new Set(['flying']))
    expect(result.pokemonTypes.get(7)).toEqual(new Set(['water']))
    expect(result.pokemonTypes.has(25)).toBe(false)
    expect(fetchMock.mock.calls[0][0]).toBe(TYPE_LIST_REQUEST_URL)
  })

  it('adds a Pokémon to every matching type and deduplicates repeated type/Pokémon pairs', async () => {
    stubTypeFetch([typeResource('fire'), typeResource('flying')], {
      fire: {
        pokemon: [
          pokemonEntry(6, 'charizard'),
          pokemonEntry(6, 'charizard', 2),
          { slot: 1, pokemon: { name: 6, url: `${POKEMON_URL}/6/` } },
        ],
      },
      flying: { pokemon: [pokemonEntry(6, 'charizard', 2)] },
    })

    const result = await fetchPokemonTypeCatalog()

    expect(result.pokemonTypes.get(6)).toEqual(new Set(['fire', 'flying']))
    expect(result.pokemonTypes.get(6)?.size).toBe(2)
    expect(result.types).toEqual(['fire', 'flying'])
  })

  it('skips malformed Pokémon entries without rejecting correctly formed entries', async () => {
    stubTypeFetch([typeResource('fire')], {
      fire: {
        pokemon: [
          null,
          3,
          {},
          { pokemon: null },
          { pokemon: {} },
          { pokemon: { name: 'no-url' } },
          { pokemon: { name: 'no-url', url: 3 } },
          { pokemon: { name: 'bad-id', url: `${POKEMON_URL}/broken/` } },
          pokemonEntry(4, 'charmander'),
        ],
      },
    })

    const result = await fetchPokemonTypeCatalog()

    expect(result.types).toEqual(['fire'])
    expect(result.pokemonTypes.get(4)).toEqual(new Set(['fire']))
    expect(result.pokemonTypes.size).toBe(1)
  })

  it('treats missing or malformed Pokémon lists as empty', async () => {
    stubTypeFetch([typeResource('fire'), typeResource('water'), typeResource('grass')], {
      fire: {},
      water: { pokemon: null },
      grass: { pokemon: 'nope' },
    })

    const result = await fetchPokemonTypeCatalog()

    expect(result).toEqual({ types: [], pokemonTypes: new Map() })
  })

  it('throws when the type list is not an array', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(Response.json({ results: null }))))

    await expect(fetchPokemonTypeCatalog()).rejects.toThrow('type "results" is not an array')
  })

  it('throws for non-OK responses', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('Server error', { status: 500 }))))

    await expect(fetchPokemonTypeCatalog()).rejects.toThrow('status 500')
  })

  it('propagates aborts', async () => {
    const controller = new AbortController()
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new DOMException('Aborted', 'AbortError'))),
    )
    controller.abort()

    await expect(fetchPokemonTypeCatalog(controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })
})

import { fetchJson, getIdFromUrl, REQUEST_TIMEOUT_MS } from './pokemon'

export type PokemonTypeCatalog = {
  /** API type names for type resources that contain at least one Pokémon, in PokeAPI order. */
  types: string[]
  /** Pokémon ID → names of all types attached to that Pokémon. */
  pokemonTypes: Map<number, Set<string>>
}

export const TYPE_LIST_URL = 'https://pokeapi.co/api/v2/type'
export const TYPE_LIST_REQUEST_URL = `${TYPE_LIST_URL}?limit=100000`

type TypeResource = {
  name: string
  url: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function readPokemonId(item: unknown): number | null {
  if (!isRecord(item)) return null
  const inner = item.pokemon
  if (!isRecord(inner) || typeof inner.url !== 'string') return null
  return getIdFromUrl(inner.url)
}

/**
 * All Pokémon types from PokeAPI. One type-list request plus one detail request per type;
 * no per-Pokémon requests. Type resources with no Pokémon are omitted.
 */
export async function fetchPokemonTypeCatalog(
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<PokemonTypeCatalog> {
  const listResponse = await fetchJson(TYPE_LIST_REQUEST_URL, signal, timeoutMs)
  if (!isRecord(listResponse) || !Array.isArray(listResponse.results)) {
    throw new Error('Unexpected PokeAPI response: type "results" is not an array')
  }

  const resources: TypeResource[] = []
  for (const entry of listResponse.results as unknown[]) {
    if (!isRecord(entry) || typeof entry.name !== 'string' || typeof entry.url !== 'string') {
      console.warn('Skipping a malformed type in the PokeAPI list:', entry)
      continue
    }
    if (entry.name === '') continue
    resources.push({ name: entry.name, url: entry.url })
  }

  const typeDetails = await Promise.all(
    resources.map(async ({ name, url }) => ({
      name,
      detail: await fetchJson(url, signal, timeoutMs),
    })),
  )

  const types: string[] = []
  const pokemonTypes = new Map<number, Set<string>>()

  for (const { name, detail } of typeDetails) {
    const pokemonIds = new Set<number>()
    if (isRecord(detail)) {
      for (const item of asArray(detail.pokemon)) {
        const id = readPokemonId(item)
        if (id !== null) pokemonIds.add(id)
      }
    }

    if (pokemonIds.size === 0) continue
    types.push(name)
    for (const id of pokemonIds) {
      const names = pokemonTypes.get(id)
      if (names) names.add(name)
      else pokemonTypes.set(id, new Set([name]))
    }
  }

  return { types, pokemonTypes }
}

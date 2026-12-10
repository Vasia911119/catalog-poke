import { getUkrainianName } from '../utils/transliterate'

const LIST_URL = 'https://pokeapi.co/api/v2/pokemon'

/** The full list of Pokémon in one request (about 1350 entries). Loaded only for search. */
export const API_URL = `${LIST_URL}?limit=100000`

/** How many cards are loaded from the API, or shown from search results, at a time. */
export const PAGE_SIZE = 20

/** URL of one page of the list: PAGE_SIZE Pokémon starting at offset. */
export function getPageUrl(offset: number): string {
  return `${LIST_URL}?limit=${PAGE_SIZE}&offset=${offset}`
}

export const REQUEST_TIMEOUT_MS = 10_000

const IMAGE_BASE_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'

export type Pokemon = {
  id: number
  name: string
  ukName: string
  imageUrl: string
}

type NamedApiResource = {
  name: string
  url: string
}

type PokemonListResponse = {
  next: string | null
  results: NamedApiResource[]
}

export type PokemonPage = {
  items: Pokemon[]
  /**
   * How many entries the API returned, including those skipped because their URL has no ID.
   * The next page starts this many entries later.
   */
  count: number
  /** False when the API says there is no next page. */
  hasMore: boolean
}

/** Returns the Pokémon ID from its API URL, or null if the URL has no ID. */
export function getIdFromUrl(url: string): number | null {
  const match = url.match(/\/pokemon\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

export function getImageUrl(id: number): string {
  return `${IMAGE_BASE_URL}/${id}.png`
}

/** The full list of Pokémon (one request). */
export async function fetchPokemonList(
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<Pokemon[]> {
  const { items } = await fetchList(API_URL, signal, timeoutMs)
  return items
}

/** One page of PAGE_SIZE Pokémon starting at offset. */
export function fetchPokemonPage(
  offset: number,
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<PokemonPage> {
  return fetchList(getPageUrl(offset), signal, timeoutMs)
}

async function fetchList(url: string, signal: AbortSignal | undefined, timeoutMs: number): Promise<PokemonPage> {
  const data = (await fetchJson(url, signal, timeoutMs)) as Partial<PokemonListResponse> | null
  if (!data || !Array.isArray(data.results)) {
    throw new Error('Unexpected PokeAPI response: "results" is not an array')
  }
  const items = (data.results as unknown[]).flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.name !== 'string' || typeof entry.url !== 'string') {
      console.warn('Skipping a malformed entry in the PokeAPI list:', entry)
      return []
    }
    const { name, url: itemUrl } = entry
    const id = getIdFromUrl(itemUrl)
    if (id === null) {
      console.warn(`Skipping Pokémon "${name}": cannot read ID from URL ${itemUrl}`)
      return []
    }
    return [{ id, name, ukName: getUkrainianName(name), imageUrl: getImageUrl(id) }]
  })
  return { items, count: data.results.length, hasMore: typeof data.next === 'string' }
}

/** GET `url` and parse JSON, with a timeout. Throws when the response is not ok. */
export async function fetchJson(url: string, signal: AbortSignal | undefined, timeoutMs: number): Promise<unknown> {
  // One controller aborted by both the timeout and the caller's signal.
  // AbortSignal.any is not used: it is missing in some browsers that Vite's default build target supports.
  const controller = new AbortController()
  const timeoutId = setTimeout(
    () => controller.abort(new DOMException(`Request timed out after ${timeoutMs} ms`, 'TimeoutError')),
    timeoutMs,
  )
  const abortFromCaller = () => controller.abort(signal?.reason)
  if (signal?.aborted) {
    abortFromCaller()
  } else {
    signal?.addEventListener('abort', abortFromCaller, { once: true })
  }

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`PokeAPI request failed with status ${response.status}`)
    }
    return await response.json()
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}

export type PokemonDetails = {
  id: number
  /** API type names ("grass", "poison"), in slot order. */
  types: string[]
  /** Null when the API gives no positive value. */
  heightM: number | null
  weightKg: number | null
  baseExperience: number | null
  /** API ability names ("solar-power"). */
  abilities: { name: string; hidden: boolean }[]
  /** API stat names ("special-attack") with their base values. */
  stats: { name: string; value: number }[]
}

export function getDetailsUrl(id: number): string {
  return `${LIST_URL}/${id}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

/** The value if it is a finite number > 0, else null. */
function positive(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null
}

/** The items with a name not seen before; the first item with each name is kept. */
function uniqueByName<T extends { name: string }>(items: T[]): T[] {
  const seen = new Set<string>()
  return items.filter(({ name }) => !seen.has(name) && seen.add(name))
}

/** `item[key].name` if it is a non-empty string, else null. */
function nestedName(item: unknown, key: string): string | null {
  if (!isRecord(item)) return null
  const inner = item[key]
  if (!isRecord(inner)) return null
  return typeof inner.name === 'string' && inner.name !== '' ? inner.name : null
}

/**
 * Details of one Pokémon. Missing or invalid values become null or are dropped,
 * so the UI never has to show "undefined" or "null".
 */
export async function fetchPokemonDetails(
  id: number,
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<PokemonDetails> {
  const data = await fetchJson(getDetailsUrl(id), signal, timeoutMs)
  if (!isRecord(data)) {
    throw new Error('Unexpected PokeAPI response: details are not an object')
  }

  const types = asArray(data.types)
    .flatMap((item) => {
      const name = nestedName(item, 'type')
      if (name === null) return []
      const slot = isRecord(item) && typeof item.slot === 'number' ? item.slot : Number.MAX_SAFE_INTEGER
      return [{ name, slot }]
    })
    .sort((a, b) => a.slot - b.slot)
  // Names are list keys in the UI, so each name appears once.
  const typeNames = uniqueByName(types).map(({ name }) => name)

  const abilities = uniqueByName(
    asArray(data.abilities).flatMap((item) => {
      const name = nestedName(item, 'ability')
      return name === null ? [] : [{ name, hidden: isRecord(item) && item.is_hidden === true }]
    }),
  )

  const stats = uniqueByName(
    asArray(data.stats).flatMap((item) => {
      const name = nestedName(item, 'stat')
      const value = isRecord(item) ? item.base_stat : undefined
      return name === null || typeof value !== 'number' || !Number.isFinite(value) ? [] : [{ name, value }]
    }),
  )

  const height = positive(data.height)
  const weight = positive(data.weight)
  return {
    id,
    types: typeNames,
    // The API gives height in decimetres and weight in hectograms.
    heightM: height === null ? null : height / 10,
    weightKg: weight === null ? null : weight / 10,
    baseExperience: positive(data.base_experience),
    abilities,
    stats,
  }
}

/** Lower case, with hyphens and runs of spaces turned into one space: "Mr-Mime" and "mr  mime" match. */
function normalizeForSearch(text: string): string {
  return text.toLowerCase().replace(/[\s-]+/g, ' ').trim()
}

/**
 * Pokémon whose English or Ukrainian name contains the query, case-insensitive.
 * A space and a hyphen count as the same character. An empty query returns the list.
 */
export function filterPokemonByName(list: Pokemon[], query: string): Pokemon[] {
  const needle = normalizeForSearch(query)
  if (needle === '') return list
  return list.filter(
    ({ name, ukName }) => normalizeForSearch(name).includes(needle) || normalizeForSearch(ukName).includes(needle),
  )
}

/**
 * The base name of a form: its longest hyphen-separated prefix that is the name of another
 * Pokémon in `names` ("pikachu-rock-star" → "pikachu", "mr-mime-galar" → "mr-mime").
 * Returns the name itself when there is no such prefix.
 */
export function getBaseName(name: string, names: ReadonlySet<string>): string {
  const parts = name.split('-')
  for (let i = parts.length - 1; i >= 1; i--) {
    const prefix = parts.slice(0, i).join('-')
    if (names.has(prefix)) return prefix
  }
  return name
}

/**
 * For each Pokémon, the images to try when its own image fails to load: the images of the
 * earlier entries in `list` with the same base name, nearest first.
 */
export function getFallbackImageUrls(list: readonly Pokemon[]): Map<number, string[]> {
  const names = new Set(list.map((p) => p.name))
  const earlierByBase = new Map<string, string[]>()
  const result = new Map<number, string[]>()
  for (const pokemon of list) {
    const base = getBaseName(pokemon.name, names)
    const earlier = earlierByBase.get(base) ?? []
    result.set(pokemon.id, [...earlier].reverse())
    earlierByBase.set(base, [...earlier, pokemon.imageUrl])
  }
  return result
}

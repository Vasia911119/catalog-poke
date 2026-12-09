export const API_URL = 'https://pokeapi.co/api/v2/pokemon?limit=20'

export const REQUEST_TIMEOUT_MS = 10_000

const IMAGE_BASE_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'

export type Pokemon = {
  id: number
  name: string
  imageUrl: string
}

type NamedApiResource = {
  name: string
  url: string
}

type PokemonListResponse = {
  results: NamedApiResource[]
}

/** Returns the Pokémon ID from its API URL, or null if the URL has no ID. */
export function getIdFromUrl(url: string): number | null {
  const match = url.match(/\/pokemon\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

export function getImageUrl(id: number): string {
  return `${IMAGE_BASE_URL}/${id}.png`
}

export async function fetchPokemonList(
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<Pokemon[]> {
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
    const response = await fetch(API_URL, { signal: controller.signal })
    if (!response.ok) {
      throw new Error(`PokeAPI request failed with status ${response.status}`)
    }
    const data = (await response.json()) as Partial<PokemonListResponse> | null
    if (!data || !Array.isArray(data.results)) {
      throw new Error('Unexpected PokeAPI response: "results" is not an array')
    }
    return data.results.flatMap(({ name, url }) => {
      const id = getIdFromUrl(url)
      if (id === null) {
        console.warn(`Skipping Pokémon "${name}": cannot read ID from URL ${url}`)
        return []
      }
      return [{ id, name, imageUrl: getImageUrl(id) }]
    })
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}

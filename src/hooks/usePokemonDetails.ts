import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonDetails, type PokemonDetails } from '../api/pokemon'

type State =
  | { status: 'loading'; data: null }
  | { status: 'error'; data: null }
  | { status: 'success'; data: PokemonDetails }

type Stored = { key: string; state: State }

const LOADING: State = { status: 'loading', data: null }

/** Loads the details of the Pokémon with this ID. A new ID or retry() starts a new request. */
export function usePokemonDetails(id: number): State & { retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const key = `${id}:${attempt}`
  const [stored, setStored] = useState<Stored>({ key, state: LOADING })

  useEffect(() => {
    const controller = new AbortController()
    fetchPokemonDetails(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setStored({ key, state: { status: 'success', data } })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error(`Failed to load details of Pokémon ${id}:`, error)
        setStored({ key, state: { status: 'error', data: null } })
      })
    return () => controller.abort()
  }, [id, key])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  // A result stored for another ID or attempt is stale: a new request is in flight.
  const state = stored.key === key ? stored.state : LOADING
  return { ...state, retry }
}

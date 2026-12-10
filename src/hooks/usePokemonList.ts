import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonList, type Pokemon } from '../api/pokemon'

type LoadState =
  | { status: 'idle'; data: null; error: null }
  | { status: 'error'; data: null; error: Error }
  | { status: 'success'; data: Pokemon[]; error: null }

type State = LoadState | { status: 'loading'; data: null; error: null }

const IDLE: LoadState = { status: 'idle', data: null, error: null }

/**
 * Loads the full Pokémon list once, the first time `enabled` is true (search or type filtering needs every Pokémon).
 * After that the list stays loaded even if `enabled` becomes false.
 */
export function usePokemonList(enabled: boolean): State & { retry: () => void } {
  const [state, setState] = useState<LoadState>(IDLE)
  const [attempt, setAttempt] = useState(0)
  const shouldLoad = enabled && state.status === 'idle'

  useEffect(() => {
    if (!shouldLoad) return
    const controller = new AbortController()

    fetchPokemonList(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setState({ status: 'success', data, error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon list:', error)
        setState({
          status: 'error',
          data: null,
          error: error instanceof Error ? error : new Error(String(error)),
        })
      })

    return () => controller.abort()
    // `attempt` restarts the request after retry().
  }, [shouldLoad, attempt])

  const retry = useCallback(() => {
    setState(IDLE)
    setAttempt((n) => n + 1)
  }, [])

  // "loading" is derived: a request is in flight whenever the list is wanted and not loaded yet.
  const current: State = shouldLoad ? { status: 'loading', data: null, error: null } : state
  return { ...current, retry }
}

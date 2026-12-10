import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonTypeCatalog, type PokemonTypeCatalog } from '../api/pokemonTypes'

type LoadState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'error'; data: null; error: Error }
  | { status: 'success'; data: PokemonTypeCatalog; error: null }

const LOADING: LoadState = { status: 'loading', data: null, error: null }

/** Loads all Pokémon type relations once. */
export function usePokemonTypes(): LoadState & { retry: () => void } {
  const [state, setState] = useState<LoadState>(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonTypeCatalog(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setState({ status: 'success', data, error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon types:', error)
        setState({
          status: 'error',
          data: null,
          error: error instanceof Error ? error : new Error(String(error)),
        })
      })

    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState(LOADING)
    setAttempt((n) => n + 1)
  }, [])

  return { ...state, retry }
}

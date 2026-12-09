import { useEffect, useState } from 'react'
import { fetchPokemonList, type Pokemon } from '../api/pokemon'

type State =
  | { status: 'loading'; data: null; error: null }
  | { status: 'error'; data: null; error: Error }
  | { status: 'success'; data: Pokemon[]; error: null }

export function usePokemonList(): State {
  const [state, setState] = useState<State>({ status: 'loading', data: null, error: null })

  useEffect(() => {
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
  }, [])

  return state
}

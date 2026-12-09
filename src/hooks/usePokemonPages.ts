import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPokemonPage, type Pokemon } from '../api/pokemon'

type State = {
  /** 'loading' and 'error' are about the first page only. */
  status: 'loading' | 'error' | 'success'
  items: Pokemon[]
  /** How many pages have loaded. Changes on every page, even one whose entries were all skipped. */
  pagesLoaded: number
  hasMore: boolean
  loadingMore: boolean
  /** True when the last request for a next page failed. */
  loadMoreFailed: boolean
}

const INITIAL: State = {
  status: 'loading',
  items: [],
  pagesLoaded: 0,
  hasMore: false,
  loadingMore: false,
  loadMoreFailed: false,
}

/** Loads the Pokémon list from the API one page at a time. */
export function usePokemonPages(): State & { loadMore: () => void; retry: () => void } {
  const [state, setState] = useState<State>(INITIAL)
  // Refs, not state: they change as soon as a response arrives, before React renders again,
  // so loadMore never asks for the same page twice.
  const controllerRef = useRef<AbortController | null>(null)
  const busyRef = useRef(false)
  const nextOffsetRef = useRef<number | null>(null)
  const firstPageFailedRef = useRef(false)

  const load = useCallback((offset: number) => {
    const controller = controllerRef.current
    if (!controller) return
    busyRef.current = true

    fetchPokemonPage(offset, controller.signal)
      .then(({ items, count, hasMore }) => {
        if (controller.signal.aborted) return
        // `count`, not items.length: skipped entries still take a place in the API list.
        nextOffsetRef.current = hasMore ? offset + count : null
        busyRef.current = false
        setState((prev) => ({
          status: 'success',
          items: [...prev.items, ...items],
          pagesLoaded: prev.pagesLoaded + 1,
          hasMore,
          loadingMore: false,
          loadMoreFailed: false,
        }))
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Failed to load Pokémon page:', error)
        busyRef.current = false
        if (offset === 0) firstPageFailedRef.current = true
        setState((prev) =>
          offset === 0
            ? { ...prev, status: 'error' }
            : { ...prev, loadingMore: false, loadMoreFailed: true },
        )
      })
  }, [])

  useEffect(() => {
    controllerRef.current = new AbortController()
    busyRef.current = false
    nextOffsetRef.current = null
    firstPageFailedRef.current = false
    // State is still INITIAL here: the first page has not arrived (or was aborted by the StrictMode re-run).
    load(0)
    return () => controllerRef.current?.abort()
  }, [load])

  const loadMore = useCallback(() => {
    const offset = nextOffsetRef.current
    if (busyRef.current || offset === null) return
    setState((prev) => ({ ...prev, loadingMore: true, loadMoreFailed: false }))
    load(offset)
  }, [load])

  /** Loads the first page again after it failed. */
  const retry = useCallback(() => {
    if (busyRef.current || !firstPageFailedRef.current) return
    firstPageFailedRef.current = false
    setState(INITIAL)
    load(0)
  }, [load])

  return { ...state, loadMore, retry }
}

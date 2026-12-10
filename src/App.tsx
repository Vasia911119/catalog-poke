import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { filterPokemonByName, getFallbackImageUrls, PAGE_SIZE, type Pokemon } from './api/pokemon'
import { ErrorMessage } from './components/ErrorMessage'
import { LoadMoreTrigger } from './components/LoadMoreTrigger'
import { Loader } from './components/Loader'
import { PokemonCard } from './components/PokemonCard'
import { PokemonDetailsModal } from './components/PokemonDetailsModal'
import { RetryMessage } from './components/RetryMessage'
import { ScrollToTopButton } from './components/ScrollToTopButton'
import { SearchInput } from './components/SearchInput'
import { ThemeToggle } from './components/ThemeToggle'
import { usePokemonList } from './hooks/usePokemonList'
import { usePokemonPages } from './hooks/usePokemonPages'

const NO_POKEMON: Pokemon[] = []

type Selected = { pokemon: Pokemon; fallbackImageUrls: readonly string[] | undefined; opener: HTMLElement }

function App() {
  const pages = usePokemonPages()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState<Selected | null>(null)
  const searching = query.trim() !== ''
  // The full list is loaded only when the user starts to search.
  const all = usePokemonList(searching)

  const changeQuery = (value: string) => {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }
  const showMoreResults = useCallback(() => setVisibleCount((count) => count + PAGE_SIZE), [])

  // Fallback images come from the list the cards are taken from: earlier entries with the same base name.
  const source = searching ? (all.status === 'success' ? all.data : NO_POKEMON) : pages.items
  const fallbacks = useMemo(() => getFallbackImageUrls(source), [source])

  const renderGrid = (list: Pokemon[]) => (
    <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {list.map((pokemon) => (
        <PokemonCard
          key={pokemon.id}
          pokemon={pokemon}
          fallbackImageUrls={fallbacks.get(pokemon.id)}
          onSelect={(_, opener) => setSelected({ pokemon, fallbackImageUrls: fallbacks.get(pokemon.id), opener })}
        />
      ))}
    </ul>
  )

  let results: ReactNode
  if (!searching) {
    results = (
      <>
        {renderGrid(pages.items)}
        {pages.loadingMore && <Loader />}
        {pages.loadMoreFailed && (
          <RetryMessage text="Не вдалося завантажити більше покемонів." onRetry={pages.loadMore} />
        )}
        {pages.hasMore && !pages.loadingMore && !pages.loadMoreFailed && (
          <LoadMoreTrigger key={`page-${pages.pagesLoaded}`} onVisible={pages.loadMore} />
        )}
      </>
    )
  } else if (all.status === 'error') {
    results = <RetryMessage text="Не вдалося завантажити список для пошуку." onRetry={all.retry} />
  } else if (all.status !== 'success') {
    results = <Loader />
  } else {
    const matches = filterPokemonByName(all.data, query)
    results =
      matches.length === 0 ? (
        <p className="text-center text-slate-600 dark:text-slate-400">Покемонів за даним іменем не знайдено.</p>
      ) : (
        <>
          {renderGrid(matches.slice(0, visibleCount))}
          {matches.length > visibleCount && (
            <LoadMoreTrigger key={`search-${visibleCount}`} onVisible={showMoreResults} />
          )}
        </>
      )
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 dark:bg-slate-900">
      {/* Three columns: an empty one keeps the title centered, the switcher sits on the right.
          Both side columns are at least as wide as the switcher (2.5rem), so the title stays centered on narrow screens. */}
      <header className="mx-auto mb-8 grid max-w-6xl grid-cols-[minmax(2.5rem,1fr)_auto_minmax(2.5rem,1fr)] items-center">
        <div />
        {/* tabIndex -1: the scroll-to-top button moves focus here; the heading is not in the Tab order. */}
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-center text-3xl font-bold text-slate-900 outline-none dark:text-slate-100"
        >
          Каталог покемонів
        </h1>
        <div className="justify-self-end">
          <ThemeToggle />
        </div>
      </header>

      {pages.status === 'loading' && <Loader />}
      {pages.status === 'error' && <ErrorMessage onRetry={pages.retry} />}
      {pages.status === 'success' && pages.items.length === 0 && (
        <p className="text-center text-slate-600 dark:text-slate-400">Покемонів не знайдено.</p>
      )}
      {pages.status === 'success' && pages.items.length > 0 && (
        <>
          <SearchInput value={query} onChange={changeQuery} />
          {results}
        </>
      )}
      <ScrollToTopButton focusTargetRef={headingRef} />
      {selected && (
        <PokemonDetailsModal
          pokemon={selected.pokemon}
          fallbackImageUrls={selected.fallbackImageUrls}
          returnFocusTo={selected.opener}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  )
}

export default App

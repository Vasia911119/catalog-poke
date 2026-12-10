import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { filterPokemonByName, getFallbackImageUrls, PAGE_SIZE, type Pokemon } from './api/pokemon'
import { ErrorMessage } from './components/ErrorMessage'
import { Header } from './components/Header'
import { LoadMoreTrigger } from './components/LoadMoreTrigger'
import { Loader } from './components/Loader'
import { PokemonCard } from './components/PokemonCard'
import { PokemonDetailsModal } from './components/PokemonDetailsModal'
import { PokemonTypeTabs } from './components/PokemonTypeTabs'
import { RetryMessage } from './components/RetryMessage'
import { ScrollToTopButton } from './components/ScrollToTopButton'
import { usePokemonList } from './hooks/usePokemonList'
import { usePokemonPages } from './hooks/usePokemonPages'
import { usePokemonTypes } from './hooks/usePokemonTypes'

const NO_POKEMON: Pokemon[] = []

type Selected = { pokemon: Pokemon; fallbackImageUrls: readonly string[] | undefined; opener: HTMLElement }

function App() {
  const pages = usePokemonPages()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState<Selected | null>(null)
  const searching = query.trim() !== ''
  const usingFullList = searching || typeFilter !== null
  // The full list is loaded for search or type filtering.
  const all = usePokemonList(usingFullList)
  const typeCatalog = usePokemonTypes()

  const changeQuery = (value: string) => {
    setQuery(value)
    setVisibleCount(PAGE_SIZE)
  }
  const changeTypeFilter = (type: string | null) => {
    setTypeFilter(type)
    setVisibleCount(PAGE_SIZE)
  }
  const showMoreResults = useCallback(() => setVisibleCount((count) => count + PAGE_SIZE), [])

  // Fallback images come from the list the cards are taken from: earlier entries with the same base name.
  const source = usingFullList ? (all.status === 'success' ? all.data : NO_POKEMON) : pages.items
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
  if (!usingFullList) {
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
    results = (
      <RetryMessage
        text={searching ? 'Не вдалося завантажити список для пошуку.' : 'Не вдалося завантажити список для фільтрації.'}
        onRetry={all.retry}
      />
    )
  } else if (all.status !== 'success') {
    results = <Loader />
  } else {
    const nameMatches = filterPokemonByName(all.data, query)
    const matches =
      typeFilter === null
        ? nameMatches
        : nameMatches.filter((pokemon) =>
            typeCatalog.status === 'success'
              ? (typeCatalog.data.pokemonTypes.get(pokemon.id)?.has(typeFilter) ?? false)
              : false,
          )
    if (matches.length === 0) {
      const emptyMessage = searching
        ? 'Покемонів за даним іменем не знайдено.'
        : typeFilter !== null
          ? 'Покемонів з вибраним типом не знайдено.'
          : 'Покемонів не знайдено.'
      results = <p className="text-center text-slate-600 dark:text-slate-400">{emptyMessage}</p>
    } else {
      results = (
        <>
          {renderGrid(matches.slice(0, visibleCount))}
          {matches.length > visibleCount && (
            <LoadMoreTrigger
              key={`filtered-${query}-${typeFilter ?? 'all'}-${visibleCount}`}
              onVisible={showMoreResults}
            />
          )}
        </>
      )
    }
  }

  return (
    <>
      <Header headingRef={headingRef} query={query} onQueryChange={changeQuery} />
      <main className="min-h-screen bg-slate-100 px-4 py-8 dark:bg-slate-900">
        {pages.status === 'loading' && <Loader />}
        {pages.status === 'error' && <ErrorMessage onRetry={pages.retry} />}
        {pages.status === 'success' && pages.items.length === 0 && (
          <p className="text-center text-slate-600 dark:text-slate-400">Покемонів не знайдено.</p>
        )}
        {pages.status === 'success' && pages.items.length > 0 && (
          <>
            {typeCatalog.status === 'loading' && <Loader />}
            {typeCatalog.status === 'error' && (
              <RetryMessage text="Не вдалося завантажити типи покемонів." onRetry={typeCatalog.retry} />
            )}
            {typeCatalog.status === 'success' && (
              <PokemonTypeTabs
                types={typeCatalog.data.types}
                selectedType={typeFilter}
                onSelect={changeTypeFilter}
              />
            )}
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
    </>
  )
}

export default App

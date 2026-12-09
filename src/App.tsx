import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { PokemonCard } from './components/PokemonCard'
import { usePokemonList } from './hooks/usePokemonList'

function App() {
  const { status, data } = usePokemonList()

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <h1 className="mb-8 text-center text-3xl font-bold text-slate-900">Каталог покемонів</h1>

      {status === 'loading' && <Loader />}
      {status === 'error' && <ErrorMessage />}
      {status === 'success' && data.length === 0 && (
        <p className="text-center text-slate-600">Покемонів не знайдено.</p>
      )}
      {status === 'success' && data.length > 0 && (
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {data.map((pokemon) => (
            <PokemonCard key={pokemon.id} pokemon={pokemon} />
          ))}
        </ul>
      )}
    </main>
  )
}

export default App

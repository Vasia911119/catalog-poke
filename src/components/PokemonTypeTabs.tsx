import { OTHER_TYPE_COLOR, TYPE_COLORS } from '../data/typeColors'
import { translateTerm, TYPE_NAMES } from '../data/ukrainianTerms'

type Props = {
  types: readonly string[]
  selectedType: string | null
  onSelect: (type: string | null) => void
}

const BASE_TAB =
  'cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold shadow-sm ring-1 transition duration-200 hover:shadow-md hover:ring-2 focus-visible:outline-none focus-visible:ring-2 motion-safe:hover:scale-105 motion-safe:focus-visible:scale-105'

const INACTIVE_TAB =
  'bg-white text-slate-800 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700'

const ACTIVE_ALL_TAB = 'bg-red-500 text-white'

const FALLBACK_ACCENT =
  'hover:ring-red-400 focus-visible:ring-slate-500 dark:hover:ring-red-500 dark:focus-visible:ring-slate-500'

/** Explicit classes so Tailwind can generate every light/dark type accent. */
const TYPE_TAB_ACCENTS: Record<string, string> = {
  all:
    'hover:ring-red-400 focus-visible:ring-red-400 dark:hover:ring-red-500 dark:focus-visible:ring-red-500',
  normal:
    'hover:ring-stone-400 focus-visible:ring-stone-400 dark:hover:ring-stone-300 dark:focus-visible:ring-stone-300',
  fire:
    'hover:ring-orange-400 focus-visible:ring-orange-400 dark:hover:ring-orange-300 dark:focus-visible:ring-orange-300',
  water:
    'hover:ring-blue-400 focus-visible:ring-blue-400 dark:hover:ring-blue-300 dark:focus-visible:ring-blue-300',
  electric:
    'hover:ring-yellow-400 focus-visible:ring-yellow-400 dark:hover:ring-yellow-300 dark:focus-visible:ring-yellow-300',
  grass:
    'hover:ring-green-400 focus-visible:ring-green-400 dark:hover:ring-green-300 dark:focus-visible:ring-green-300',
  ice:
    'hover:ring-cyan-400 focus-visible:ring-cyan-400 dark:hover:ring-cyan-300 dark:focus-visible:ring-cyan-300',
  fighting:
    'hover:ring-red-500 focus-visible:ring-red-500 dark:hover:ring-red-400 dark:focus-visible:ring-red-400',
  poison:
    'hover:ring-purple-400 focus-visible:ring-purple-400 dark:hover:ring-purple-300 dark:focus-visible:ring-purple-300',
  ground:
    'hover:ring-amber-400 focus-visible:ring-amber-400 dark:hover:ring-amber-300 dark:focus-visible:ring-amber-300',
  flying:
    'hover:ring-indigo-400 focus-visible:ring-indigo-400 dark:hover:ring-indigo-300 dark:focus-visible:ring-indigo-300',
  psychic:
    'hover:ring-pink-400 focus-visible:ring-pink-400 dark:hover:ring-pink-300 dark:focus-visible:ring-pink-300',
  bug:
    'hover:ring-lime-400 focus-visible:ring-lime-400 dark:hover:ring-lime-300 dark:focus-visible:ring-lime-300',
  rock:
    'hover:ring-yellow-500 focus-visible:ring-yellow-500 dark:hover:ring-yellow-400 dark:focus-visible:ring-yellow-400',
  ghost:
    'hover:ring-violet-400 focus-visible:ring-violet-400 dark:hover:ring-violet-300 dark:focus-visible:ring-violet-300',
  dragon:
    'hover:ring-indigo-500 focus-visible:ring-indigo-500 dark:hover:ring-indigo-300 dark:focus-visible:ring-indigo-300',
  dark:
    'hover:ring-stone-500 focus-visible:ring-stone-500 dark:hover:ring-stone-300 dark:focus-visible:ring-stone-300',
  steel:
    'hover:ring-slate-400 focus-visible:ring-slate-400 dark:hover:ring-slate-300 dark:focus-visible:ring-slate-300',
  fairy:
    'hover:ring-pink-300 focus-visible:ring-pink-300 dark:hover:ring-pink-400 dark:focus-visible:ring-pink-400',
}

function tabClass(type: string, selected: boolean): string {
  const accent = TYPE_TAB_ACCENTS[type] ?? FALLBACK_ACCENT
  if (!selected) return [BASE_TAB, INACTIVE_TAB, accent].join(' ')

  const active = type === 'all' ? ACTIVE_ALL_TAB : (TYPE_COLORS[type] ?? OTHER_TYPE_COLOR)
  return [BASE_TAB, active, accent].join(' ')
}

export function PokemonTypeTabs({ types, selectedType, onSelect }: Props) {
  return (
    <nav aria-label="Фільтр за типом" className="mx-auto mb-8 max-w-6xl">
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Типи покемонів">
        <button
          type="button"
          aria-pressed={selectedType === null}
          onClick={() => onSelect(null)}
          className={tabClass('all', selectedType === null)}
        >
          Усі
        </button>
        {types.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={selectedType === type}
            onClick={() => onSelect(type)}
            className={tabClass(type, selectedType === type)}
          >
            {translateTerm(TYPE_NAMES, type)}
          </button>
        ))}
      </div>
    </nav>
  )
}

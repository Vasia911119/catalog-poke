import type { Pokemon } from '../api/pokemon'
import { capitalize } from '../data/ukrainianTerms'
import { PokemonImage } from './PokemonImage'

type Props = {
  pokemon: Pokemon
  /** Images to try, in order, when the Pokémon's own image fails to load. */
  fallbackImageUrls?: readonly string[]
  /** Called when the card is clicked or activated from the keyboard, with the card's button. */
  onSelect?: (pokemon: Pokemon, button: HTMLButtonElement) => void
}

export function PokemonCard({ pokemon, fallbackImageUrls = [], onSelect }: Props) {
  // A heading cannot be inside a <button>. The button wraps the name, and its ::after
  // covers the whole card, so a click anywhere on the card opens the details.
  return (
    <li className="relative flex flex-col items-center rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition duration-200 hover:shadow-md hover:ring-2 hover:ring-red-400 motion-safe:hover:scale-105 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-slate-500 dark:bg-slate-800 dark:ring-slate-700 dark:hover:ring-red-500">
      <PokemonImage pokemon={pokemon} fallbackImageUrls={fallbackImageUrls} size={160} />
      <h2 className="mt-3 text-center text-lg font-semibold text-slate-800 dark:text-slate-100">
        <button
          type="button"
          onClick={(event) => onSelect?.(pokemon, event.currentTarget)}
          className="cursor-pointer outline-none after:absolute after:inset-0 after:rounded-xl"
        >
          {pokemon.ukName}
        </button>
      </h2>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">{capitalize(pokemon.name)}</p>
    </li>
  )
}

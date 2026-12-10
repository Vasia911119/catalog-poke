import { useState } from 'react'
import type { Pokemon } from '../api/pokemon'

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

type Props = {
  pokemon: Pokemon
  /** Images to try, in order, when the Pokémon's own image fails to load. */
  fallbackImageUrls?: readonly string[]
}

export function PokemonCard({ pokemon, fallbackImageUrls = [] }: Props) {
  const englishName = capitalize(pokemon.name)
  const imageUrls = [pokemon.imageUrl, ...fallbackImageUrls]
  // The failed-image count belongs to one list of URLs. When the list changes (for example when
  // the card moves between search results and the paged catalog), start again from the first URL.
  const urlsKey = imageUrls.join('\n')
  const [failed, setFailed] = useState({ urlsKey, count: 0 })
  const imageIndex = failed.urlsKey === urlsKey ? failed.count : 0
  const imageUrl = imageUrls[imageIndex]

  return (
    <li className="flex flex-col items-center rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md dark:bg-slate-800 dark:ring-slate-700">
      {imageUrl === undefined ? (
        <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-slate-100 text-center text-sm text-slate-500 dark:bg-slate-700 dark:text-slate-400">
          Зображення недоступне
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={pokemon.ukName}
          width={160}
          height={160}
          loading="lazy"
          onError={() => setFailed({ urlsKey, count: imageIndex + 1 })}
          className="h-40 w-40 object-contain"
        />
      )}
      <h2 className="mt-3 text-center text-lg font-semibold text-slate-800 dark:text-slate-100">{pokemon.ukName}</h2>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">{englishName}</p>
    </li>
  )
}

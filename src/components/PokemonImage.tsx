import { useState } from 'react'
import type { Pokemon } from '../api/pokemon'

type Props = {
  pokemon: Pokemon
  /** Images to try, in order, when the Pokémon's own image fails to load. */
  fallbackImageUrls?: readonly string[]
  /** Width and height in pixels. */
  size: number
}

/** The Pokémon's image; on a load error it tries each fallback, then shows a placeholder. */
export function PokemonImage({ pokemon, fallbackImageUrls = [], size }: Props) {
  const imageUrls = [pokemon.imageUrl, ...fallbackImageUrls]
  // The failed-image count belongs to one list of URLs. When the list changes (for example when
  // the card moves between search results and the paged catalog), start again from the first URL.
  const urlsKey = imageUrls.join('\n')
  const [failed, setFailed] = useState({ urlsKey, count: 0 })
  const imageIndex = failed.urlsKey === urlsKey ? failed.count : 0
  const imageUrl = imageUrls[imageIndex]

  if (imageUrl === undefined) {
    return (
      <div
        style={{ width: size, height: size }}
        className="flex items-center justify-center rounded-lg bg-slate-100 text-center text-sm text-slate-500 dark:bg-slate-700 dark:text-slate-400"
      >
        Зображення недоступне
      </div>
    )
  }
  return (
    <img
      src={imageUrl}
      alt={pokemon.ukName}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed({ urlsKey, count: imageIndex + 1 })}
      style={{ width: size, height: size }}
      className="object-contain"
    />
  )
}

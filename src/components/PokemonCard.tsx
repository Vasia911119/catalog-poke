import { useState } from 'react'
import type { Pokemon } from '../api/pokemon'

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  const name = capitalize(pokemon.name)
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <li className="flex flex-col items-center rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md">
      {imageFailed ? (
        <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-slate-100 text-center text-sm text-slate-500">
          Зображення недоступне
        </div>
      ) : (
        <img
          src={pokemon.imageUrl}
          alt={name}
          width={160}
          height={160}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-40 w-40 object-contain"
        />
      )}
      <h2 className="mt-3 text-lg font-semibold text-slate-800">{name}</h2>
    </li>
  )
}

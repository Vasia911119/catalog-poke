import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Pokemon } from '../api/pokemon'
import { PokemonCard } from './PokemonCard'

const BELLE: Pokemon = { id: 10081, name: 'pikachu-belle', ukName: 'Пікачу-белле', imageUrl: 'img/10081' }

function renderCard(fallbackImageUrls: string[]) {
  return render(
    <ul>
      <PokemonCard pokemon={BELLE} fallbackImageUrls={fallbackImageUrls} />
    </ul>,
  )
}

const image = () => screen.queryByRole('img', { name: 'Пікачу-белле' })

describe('PokemonCard', () => {
  it('tries each fallback image in order, then shows the placeholder', () => {
    renderCard(['img/10080', 'img/25'])
    expect(image()).toHaveAttribute('src', 'img/10081')

    fireEvent.error(image()!)
    expect(image()).toHaveAttribute('src', 'img/10080')

    fireEvent.error(image()!)
    expect(image()).toHaveAttribute('src', 'img/25')

    fireEvent.error(image()!)
    expect(image()).not.toBeInTheDocument()
    expect(screen.getByText('Зображення недоступне')).toBeInTheDocument()
  })

  it('starts again from its own image when the fallback list changes', () => {
    // Search results give the card two fallbacks; the paged catalog gives it none.
    const { rerender } = renderCard(['img/10080', 'img/25'])
    fireEvent.error(image()!)
    expect(image()).toHaveAttribute('src', 'img/10080')

    rerender(
      <ul>
        <PokemonCard pokemon={BELLE} fallbackImageUrls={[]} />
      </ul>,
    )

    expect(image()).toHaveAttribute('src', 'img/10081')
    expect(screen.queryByText('Зображення недоступне')).not.toBeInTheDocument()
  })
})

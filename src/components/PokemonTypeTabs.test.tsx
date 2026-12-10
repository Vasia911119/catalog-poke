import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TYPE_NAMES } from '../data/ukrainianTerms'
import { PokemonTypeTabs } from './PokemonTypeTabs'

const TYPE_NAMES_TO_TEST = Object.keys(TYPE_NAMES)

function renderTabs(types: readonly string[] = ['fire', 'water', 'grass', 'electric', 'poison', 'flying'], selectedType: string | null = null) {
  const onSelect = vi.fn()
  const utils = render(<PokemonTypeTabs types={types} selectedType={selectedType} onSelect={onSelect} />)
  const group = screen.getByRole('group', { name: 'Типи покемонів' })
  return { ...utils, group, onSelect }
}

describe('PokemonTypeTabs', () => {
  it('renders «Усі» first, then every supplied type in Pokémon wording', () => {
    const { group } = renderTabs(TYPE_NAMES_TO_TEST)
    const buttons = within(group).getAllByRole('button')

    expect(buttons[0]).toHaveTextContent('Усі')
    expect(buttons.map((button) => button.textContent)).toEqual([
      'Усі',
      ...TYPE_NAMES_TO_TEST.map((type) => TYPE_NAMES[type]),
    ])
    expect(within(group).getByRole('button', { name: 'Вогняний' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'Трав\'яний' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'Водяний' })).toBeInTheDocument()
  })

  it('marks the selected type and returns API type names, or null for «Усі»', () => {
    const { group, onSelect } = renderTabs(['fire', 'water'], 'fire')
    const all = within(group).getByRole('button', { name: 'Усі' })
    const fire = within(group).getByRole('button', { name: 'Вогняний' })
    const water = within(group).getByRole('button', { name: 'Водяний' })

    expect(all).toHaveAttribute('aria-pressed', 'false')
    expect(fire).toHaveAttribute('aria-pressed', 'true')
    expect(water).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(water)
    expect(onSelect).toHaveBeenLastCalledWith('water')
    fireEvent.click(all)
    expect(onSelect).toHaveBeenLastCalledWith(null)
  })

  it('uses card animation, hover, focus, type colors, and explicit light/dark classes', () => {
    const { group } = renderTabs(['fire'], null)
    const inactiveFire = within(group).getByRole('button', { name: 'Вогняний' })
    const classes = inactiveFire.className

    for (const className of [
      'rounded-xl',
      'transition',
      'duration-200',
      'hover:shadow-md',
      'hover:ring-2',
      'hover:ring-orange-400',
      'focus-visible:ring-2',
      'focus-visible:ring-orange-400',
      'focus-visible:outline-none',
      'motion-safe:hover:scale-105',
      'motion-safe:focus-visible:scale-105',
      'bg-white',
      'text-slate-800',
      'ring-slate-200',
      'dark:bg-slate-800',
      'dark:text-slate-100',
      'dark:ring-slate-700',
      'dark:hover:ring-orange-300',
      'dark:focus-visible:ring-orange-300',
    ]) {
      expect(classes).toContain(className)
    }
  })

  it('uses the existing type color when selected', () => {
    const { group } = renderTabs(['fire', 'electric', 'dark'], 'fire')
    expect(within(group).getByRole('button', { name: 'Вогняний' }).className).toContain('bg-orange-500')
    expect(within(group).getByRole('button', { name: 'Вогняний' }).className).toContain('text-white')
  })
})

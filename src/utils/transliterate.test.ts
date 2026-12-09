import { describe, expect, it } from 'vitest'
import { getUkrainianName, transliterate } from './transliterate'

describe('transliterate', () => {
  it('uses digraph rules before single letters', () => {
    expect(transliterate('pikachu')).toBe('пікачу')
    expect(transliterate('charizard')).toBe('чарізард')
  })

  it('keeps hyphens and digits', () => {
    expect(transliterate('porygon-z')).toBe('порігон-з')
    expect(transliterate('pokemon-25')).toBe('покемон-25')
  })

  it('ignores the case of the input', () => {
    expect(transliterate('LUCARIO')).toBe('лукаріо')
  })

  it('writes є, йо and ї for "y" + vowel at the start of a word or after a vowel', () => {
    expect(transliterate('yeti')).toBe('єті')
    expect(transliterate('yoyo')).toBe('йойо')
    expect(transliterate('yin')).toBe('їн')
    expect(transliterate('mega-yeti')).toBe('мега-єті')
  })

  it('keeps "y" + vowel after a consonant as before', () => {
    expect(transliterate('kyogre')).toBe('кіогре')
    expect(transliterate('gyarados')).toBe('гярадос')
  })

  it('writes й for "y" after a vowel', () => {
    expect(transliterate('rayquaza')).toBe('райкваза')
  })
})

describe('getUkrainianName', () => {
  it('prefers the dictionary over transliteration', () => {
    expect(getUkrainianName('bulbasaur')).toBe('Бульбазавр')
    expect(getUkrainianName('mr-mime')).toBe('Містер Майм')
  })

  it('uses the dictionary for the base name of a form and transliterates the rest', () => {
    expect(getUkrainianName('venusaur-mega')).toBe('Венузавр-мега')
    expect(getUkrainianName('charizard-mega-x')).toBe('Чарізард-мега-кс')
    expect(getUkrainianName('mr-mime-galar')).toBe('Містер Майм-галар')
    expect(getUkrainianName('nidoran-f')).toBe('Нідоран♀')
  })

  it('transliterates and capitalizes a name outside the dictionary', () => {
    expect(getUkrainianName('lucario')).toBe('Лукаріо')
  })

  it('does not read names from Object.prototype', () => {
    expect(getUkrainianName('constructor')).toBe('Конструктор')
  })
})

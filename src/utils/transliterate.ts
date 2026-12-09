import { UKRAINIAN_NAMES } from '../data/ukrainianNames'

// Checked before single letters, so "ch" becomes "ч" and not "кх".
const DIGRAPHS: Record<string, string> = {
  sh: 'ш',
  ch: 'ч',
  zh: 'ж',
  kh: 'х',
  ts: 'ц',
  ph: 'ф',
  th: 'т',
  ck: 'к',
  qu: 'кв',
  oo: 'у',
  ee: 'і',
  ya: 'я',
  yu: 'ю',
}

// "y" + vowel at the start of a word or after a vowel, where "y" sounds like "й".
const IOTATED: Record<string, string> = {
  ye: 'є',
  yo: 'йо',
  yi: 'ї',
}

const LETTERS: Record<string, string> = {
  a: 'а',
  b: 'б',
  c: 'к',
  d: 'д',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'х',
  i: 'і',
  j: 'дж',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  q: 'к',
  r: 'р',
  s: 'с',
  t: 'т',
  u: 'у',
  v: 'в',
  w: 'в',
  x: 'кс',
  y: 'і',
  z: 'з',
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u'])

/** True at the start of the text or of a hyphen-separated part, or right after a vowel. */
function isAfterWordStartOrVowel(text: string, i: number): boolean {
  return i === 0 || text[i - 1] === '-' || VOWELS.has(text[i - 1])
}

/** Rough Latin → Ukrainian Cyrillic transliteration. Characters without a rule (hyphens, digits) stay. */
export function transliterate(name: string): string {
  const text = name.toLowerCase()
  let result = ''
  let i = 0
  while (i < text.length) {
    const pair = text.slice(i, i + 2)
    const iotated = isAfterWordStartOrVowel(text, i) ? IOTATED[pair] : undefined
    const digraph = iotated ?? DIGRAPHS[pair]
    if (digraph !== undefined) {
      result += digraph
      i += 2
    } else if (text[i] === 'y' && i > 0 && VOWELS.has(text[i - 1])) {
      // "y" after a vowel and not before one: "ray" → "рай".
      result += 'й'
      i += 1
    } else {
      result += LETTERS[text[i]] ?? text[i]
      i += 1
    }
  }
  return result
}

// Object.hasOwn: a name such as "constructor" must not hit Object.prototype.
function lookUp(name: string): string | undefined {
  return Object.hasOwn(UKRAINIAN_NAMES, name) ? UKRAINIAN_NAMES[name] : undefined
}

/**
 * Ukrainian name, first letter capitalized:
 * - the dictionary value if the whole name is in it;
 * - for a form such as "venusaur-mega", the dictionary value of the longest hyphen-separated
 *   prefix plus the transliterated rest ("Венузавр-мега");
 * - else a transliteration of the whole name.
 */
export function getUkrainianName(name: string): string {
  let ukName = lookUp(name)
  if (ukName === undefined) {
    const parts = name.split('-')
    for (let i = parts.length - 1; i >= 1 && ukName === undefined; i--) {
      const base = lookUp(parts.slice(0, i).join('-'))
      if (base !== undefined) ukName = `${base}-${transliterate(parts.slice(i).join('-'))}`
    }
  }
  ukName ??= transliterate(name)
  return ukName.charAt(0).toUpperCase() + ukName.slice(1)
}

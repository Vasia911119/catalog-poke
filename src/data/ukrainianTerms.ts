/** Ukrainian names of Pokémon types, keyed by the API type name. Common fan names, not official. */
export const TYPE_NAMES: Record<string, string> = {
  normal: 'Нормальний',
  fire: 'Вогняний',
  water: 'Водяний',
  electric: 'Електричний',
  grass: "Трав'яний",
  ice: 'Крижаний',
  fighting: 'Бойовий',
  poison: 'Отруйний',
  ground: 'Земляний',
  flying: 'Літаючий',
  psychic: 'Психічний',
  bug: 'Комаха',
  rock: "Кам'яний",
  ghost: 'Привид',
  dragon: 'Дракон',
  dark: 'Темний',
  steel: 'Сталевий',
  fairy: 'Фея',
}

/** Ukrainian names of base stats, keyed by the API stat name. */
export const STAT_NAMES: Record<string, string> = {
  hp: "Здоров'я",
  attack: 'Атака',
  defense: 'Захист',
  'special-attack': 'Спец. атака',
  'special-defense': 'Спец. захист',
  speed: 'Швидкість',
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "solar-power" → "Solar power". */
export function formatApiName(name: string): string {
  return capitalize(name.replace(/-/g, ' '))
}

/** The Ukrainian name from `dictionary`, or the formatted API name when it is not there. */
export function translateTerm(dictionary: Record<string, string>, name: string): string {
  return Object.hasOwn(dictionary, name) ? dictionary[name] : formatApiName(name)
}

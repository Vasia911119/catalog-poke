export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'theme'

// The inline script in index.html repeats this logic, so the theme is set before the first paint.

function readSavedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    // localStorage can throw, for example when storage is blocked.
    return null
  }
}

/** The saved choice if there is one, else the system setting. */
export function getInitialTheme(): Theme {
  const saved = readSavedTheme()
  if (saved) return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // The theme still applies for this visit; it is just not remembered.
  }
}

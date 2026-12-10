import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { THEME_STORAGE_KEY } from '../utils/theme'
import { ThemeToggle } from './ThemeToggle'

const TO_DARK = 'Увімкнути темну тему'
const TO_LIGHT = 'Увімкнути світлу тему'

function stubSystemTheme(dark: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: dark && query.includes('dark'), media: query })),
  )
}

const isDark = () => document.documentElement.classList.contains('dark')

/** Imitates another tab: it writes localStorage, then this tab gets a 'storage' event. */
function changeInOtherTab(key: string | null, newValue: string | null) {
  if (key === null) localStorage.clear()
  else if (newValue === null) localStorage.removeItem(key)
  else localStorage.setItem(key, newValue)
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key, newValue }))
  })
}

// localStorage and the theme on <html> are reset after each test in src/setupTests.ts.

describe('ThemeToggle', () => {
  it('uses the light system theme when nothing is saved', () => {
    stubSystemTheme(false)
    render(<ThemeToggle />)
    expect(isDark()).toBe(false)
    expect(document.documentElement.style.colorScheme).toBe('light')
    expect(screen.getByRole('button', { name: TO_DARK })).toBeInTheDocument()
  })

  it('uses the dark system theme when nothing is saved', () => {
    stubSystemTheme(true)
    render(<ThemeToggle />)
    expect(isDark()).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe('dark')
    expect(screen.getByRole('button', { name: TO_LIGHT })).toBeInTheDocument()
  })

  it('falls back to the light theme when matchMedia is not available', () => {
    vi.stubGlobal('matchMedia', undefined)
    render(<ThemeToggle />)
    expect(isDark()).toBe(false)
    expect(screen.getByRole('button', { name: TO_DARK })).toBeInTheDocument()
  })

  it('prefers the saved theme over the system theme', () => {
    stubSystemTheme(false)
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    render(<ThemeToggle />)
    expect(isDark()).toBe(true)
    expect(screen.getByRole('button', { name: TO_LIGHT })).toBeInTheDocument()
  })

  it('ignores an invalid saved value', () => {
    stubSystemTheme(true)
    localStorage.setItem(THEME_STORAGE_KEY, 'purple')
    render(<ThemeToggle />)
    expect(isDark()).toBe(true)
  })

  it('switches and saves the theme on click', () => {
    stubSystemTheme(false)
    render(<ThemeToggle />)

    fireEvent.click(screen.getByRole('button', { name: TO_DARK }))
    expect(isDark()).toBe(true)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(screen.getByRole('button', { name: TO_LIGHT })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: TO_LIGHT }))
    expect(isDark()).toBe(false)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    expect(screen.getByRole('button', { name: TO_DARK })).toBeInTheDocument()
  })

  it('does not save anything before the first click', () => {
    stubSystemTheme(true)
    render(<ThemeToggle />)
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
  })

  describe('change in another tab', () => {
    it('follows the theme chosen in another tab', () => {
      stubSystemTheme(false)
      render(<ThemeToggle />)

      changeInOtherTab(THEME_STORAGE_KEY, 'dark')
      expect(isDark()).toBe(true)
      expect(screen.getByRole('button', { name: TO_LIGHT })).toBeInTheDocument()

      changeInOtherTab(THEME_STORAGE_KEY, 'light')
      expect(isDark()).toBe(false)
      expect(screen.getByRole('button', { name: TO_DARK })).toBeInTheDocument()
    })

    it('goes back to the system theme when the saved value is removed or storage is cleared', () => {
      stubSystemTheme(true)
      localStorage.setItem(THEME_STORAGE_KEY, 'light')
      render(<ThemeToggle />)
      expect(isDark()).toBe(false)

      changeInOtherTab(THEME_STORAGE_KEY, null)
      expect(isDark()).toBe(true)

      changeInOtherTab(THEME_STORAGE_KEY, 'light')
      expect(isDark()).toBe(false)

      changeInOtherTab(null, null)
      expect(isDark()).toBe(true)
    })

    it('ignores changes of other keys', () => {
      stubSystemTheme(false)
      render(<ThemeToggle />)
      changeInOtherTab('other-key', 'dark')
      expect(isDark()).toBe(false)
    })
  })
})

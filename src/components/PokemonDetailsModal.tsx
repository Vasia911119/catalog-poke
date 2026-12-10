import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Pokemon, PokemonDetails } from '../api/pokemon'
import { capitalize, formatApiName, STAT_NAMES, translateTerm, TYPE_NAMES } from '../data/ukrainianTerms'
import { usePokemonDetails } from '../hooks/usePokemonDetails'
import { Loader } from './Loader'
import { PokemonImage } from './PokemonImage'
import { RetryMessage } from './RetryMessage'

/** The highest possible base stat; a full bar. */
export const MAX_STAT = 255

const TYPE_COLORS: Record<string, string> = {
  normal: 'bg-stone-400 text-white',
  fire: 'bg-orange-500 text-white',
  water: 'bg-blue-500 text-white',
  electric: 'bg-yellow-400 text-slate-900',
  grass: 'bg-green-500 text-white',
  ice: 'bg-cyan-300 text-slate-900',
  fighting: 'bg-red-700 text-white',
  poison: 'bg-purple-500 text-white',
  ground: 'bg-amber-600 text-white',
  flying: 'bg-indigo-400 text-white',
  psychic: 'bg-pink-500 text-white',
  bug: 'bg-lime-600 text-white',
  rock: 'bg-yellow-700 text-white',
  ghost: 'bg-violet-700 text-white',
  dragon: 'bg-indigo-700 text-white',
  dark: 'bg-stone-700 text-white',
  steel: 'bg-slate-400 text-slate-900',
  fairy: 'bg-pink-300 text-slate-900',
}
const OTHER_TYPE_COLOR = 'bg-slate-500 text-white'

const numberFormat = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 })

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

type Props = {
  pokemon: Pokemon
  fallbackImageUrls?: readonly string[]
  /**
   * Gets focus back when the modal closes. Without it, the element focused when the modal opened.
   * Pass it: Safari does not focus a button on a mouse click.
   */
  returnFocusTo?: HTMLElement | null
  onClose: () => void
}

/** Moves Tab and Shift+Tab focus in a cycle inside `panel`, also when focus is outside it. */
function trapTab(event: KeyboardEvent, panel: HTMLElement) {
  const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)]
  const active = document.activeElement
  if (focusable.length === 0) {
    event.preventDefault()
    panel.focus()
    return
  }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  // Focus can leave the panel when the focused element is removed (e.g. the retry button).
  const outside = !(active instanceof Node) || !panel.contains(active) || active === panel
  if (event.shiftKey && (outside || active === first)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (outside || active === last)) {
    event.preventDefault()
    first.focus()
  }
}

export function PokemonDetailsModal({ pokemon, fallbackImageUrls, returnFocusTo, onClose }: Props) {
  const details = usePokemonDetails(pokemon.id)
  const titleId = useId()
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  // A press that starts inside the panel and ends on the overlay (e.g. selecting text) must not close.
  const pressStartedInPanel = useRef(false)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })
  // Read once, when the modal opens.
  const returnFocusRef = useRef(returnFocusTo)

  // Focus, scroll lock, inert page and keys. On close, everything is restored
  // and focus goes back to what opened the modal.
  useEffect(() => {
    const opener =
      returnFocusRef.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    const body = document.body
    const root = document.documentElement

    // Hiding the scrollbar makes the page wider by its width; padding of the same width keeps the page in place.
    const previousOverflow = body.style.overflow
    const previousPaddingRight = body.style.paddingRight
    const scrollbarWidth = window.innerWidth - root.clientWidth
    if (root.clientWidth > 0 && scrollbarWidth > 0) {
      const padding = parseFloat(getComputedStyle(body).paddingRight) || 0
      body.style.paddingRight = `${padding + scrollbarWidth}px`
    }
    body.style.overflow = 'hidden'

    // The page behind the modal: no focus, no pointer, hidden from assistive tech.
    const madeInert = [...body.children].filter((el) => el !== overlayRef.current && !el.hasAttribute('inert'))
    for (const el of madeInert) el.setAttribute('inert', '')

    closeRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Esc that ends an IME composition or that another handler took is not for the modal.
        if (event.isComposing || event.defaultPrevented) return
        event.preventDefault()
        onCloseRef.current()
      } else if (event.key === 'Tab' && panelRef.current) {
        trapTab(event, panelRef.current)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      for (const el of madeInert) el.removeAttribute('inert')
      body.style.overflow = previousOverflow
      body.style.paddingRight = previousPaddingRight
      opener?.focus({ preventScroll: true })
    }
  }, [])

  // When the focused element disappears (the retry button after a click), focus the panel, not <body>.
  useEffect(() => {
    const panel = panelRef.current
    if (panel && !panel.contains(document.activeElement)) panel.focus()
  }, [details.status])

  let body: ReactNode
  if (details.status === 'loading') {
    body = <Loader />
  } else if (details.status === 'error') {
    body = <RetryMessage text="Не вдалося завантажити дані покемона." onRetry={details.retry} />
  } else {
    body = <DetailsBody details={details.data} />
  }

  // A portal into <body>: the rest of the page can then be made inert without the modal.
  return createPortal(
    <div
      ref={overlayRef}
      data-testid="modal-overlay"
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        pressStartedInPanel.current = event.target !== event.currentTarget
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pressStartedInPanel.current) onClose()
        pressStartedInPanel.current = false
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative max-h-full outline-none w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700"
      >
        <button
          ref={closeRef}
          type="button"
          aria-label="Закрити"
          title="Закрити"
          onClick={onClose}
          className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-[rotate,background-color,color] duration-700 hover:bg-slate-100 hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none motion-safe:hover:rotate-180 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100 dark:focus-visible:ring-slate-500"
        >
          {/* An SVG cross, not the "×" character: a font glyph is not centered in the circle. */}
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <header className="flex flex-col items-center text-center">
          <PokemonImage pokemon={pokemon} fallbackImageUrls={fallbackImageUrls} size={192} />
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">№ {pokemon.id}</p>
          <h2 id={titleId} className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {pokemon.ukName}
          </h2>
          <p className="text-slate-500 dark:text-slate-400">{capitalize(pokemon.name)}</p>
        </header>

        <div className="mt-4">{body}</div>
      </div>
    </div>,
    document.body,
  )
}

function DetailsBody({ details }: { details: PokemonDetails }) {
  const facts: [string, string][] = []
  if (details.heightM !== null) facts.push(['Зріст', `${numberFormat.format(details.heightM)} м`])
  if (details.weightKg !== null) facts.push(['Вага', `${numberFormat.format(details.weightKg)} кг`])
  if (details.baseExperience !== null) facts.push(['Базовий досвід', numberFormat.format(details.baseExperience)])

  return (
    <div className="flex flex-col gap-5 text-slate-800 dark:text-slate-200">
      {details.types.length > 0 && (
        <ul aria-label="Типи" className="flex flex-wrap justify-center gap-2">
          {details.types.map((type) => (
            <li
              key={type}
              className={`rounded-full px-3 py-0.5 text-sm font-medium ${TYPE_COLORS[type] ?? OTHER_TYPE_COLOR}`}
            >
              {translateTerm(TYPE_NAMES, type)}
            </li>
          ))}
        </ul>
      )}

      {facts.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {facts.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {details.abilities.length > 0 && (
        <section>
          <h3 className="mb-1 font-semibold">Здібності</h3>
          <ul className="list-inside list-disc">
            {details.abilities.map(({ name, hidden }) => (
              <li key={name}>
                {formatApiName(name)}
                {hidden && <span className="text-slate-500 dark:text-slate-400"> (прихована)</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {details.stats.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold">Базові характеристики</h3>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-sm">
            {details.stats.map(({ name, value }) => (
              <div key={name} className="contents">
                <dt className="text-slate-500 dark:text-slate-400">{translateTerm(STAT_NAMES, name)}</dt>
                <dd className="flex items-center gap-3">
                  <span className="w-8 text-right font-medium tabular-nums">{value}</span>
                  <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <span
                      className="block h-full rounded-full bg-red-500"
                      style={{ width: `${Math.min(100, Math.max(0, (value / MAX_STAT) * 100))}%` }}
                    />
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}

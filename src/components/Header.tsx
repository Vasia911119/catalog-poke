import type { RefObject } from 'react'
import { SearchInput } from './SearchInput'
import { ThemeToggle } from './ThemeToggle'

type Props = {
  /** Gets keyboard focus after the "scroll to top" click, like the page heading did before. */
  headingRef: RefObject<HTMLHeadingElement | null>
  query: string
  onQueryChange: (value: string) => void
}

/** The Poké Ball logo, same geometry as the scroll-to-top button, but white:
    the header background is already red, so the red half would blend into it. */
function PokeballLogo() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="h-9 w-9 shrink-0">
      <path d="M2 50a48 48 0 0 1 96 0z" className="fill-white" />
      <circle cx="50" cy="50" r="47" fill="none" strokeWidth="6" className="stroke-white" />
      <rect x="2" y="46" width="96" height="8" className="fill-white" />
      {/* The button cuts a hole through the band and the halves; it matches the header background. */}
      <circle cx="50" cy="50" r="15" className="fill-red-600 dark:fill-red-800" />
      <circle cx="50" cy="50" r="6" className="fill-white" />
    </svg>
  )
}

export function Header({ headingRef, query, onQueryChange }: Props) {
  return (
    <header className="border-b border-red-700 bg-red-600 shadow-sm dark:border-red-900 dark:bg-red-800">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 lg:grid lg:grid-cols-3">
        {/* flex-1 with basis 0: the group grows and leaves room for the toggle on the same row,
            so at narrow widths the heading wraps instead of pushing the toggle to its own row. */}
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <PokeballLogo />
          {/* tabIndex -1: the scroll-to-top button moves focus here; the heading is not in the Tab order. */}
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold text-white outline-none sm:text-3xl"
          >
            Каталог покемонів
          </h1>
        </div>
        {/* The wrapper is full width below lg, so the search always gets its own centered line;
            the inner box keeps it at max-w-md. At lg the middle grid column centers it. */}
        <div className="order-last w-full lg:order-none">
          <div className="mx-auto w-full max-w-md">
            <SearchInput value={query} onChange={onQueryChange} />
          </div>
        </div>
        <div className="ml-auto shrink-0 lg:ml-0 lg:justify-self-end">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

# Pokémon catalog

A page that shows Pokémon from [PokeAPI](https://pokeapi.co/docs/v2) as cards with an image, a Ukrainian name and the English name, with a search by name.

Stack: Vite, React, TypeScript, Tailwind CSS. Tests: Vitest and React Testing Library.

## How it works

- The catalog loads 20 Pokémon at a time: `GET https://pokeapi.co/api/v2/pokemon?limit=20&offset=N`. When you scroll to the bottom, the next page is requested. If a next page fails, the page shows a retry button.
- Search needs every name, so the first time you type, one request loads the full list: `GET https://pokeapi.co/api/v2/pokemon?limit=100000`. Results are those whose English or Ukrainian name contains the query (case-insensitive; a space and a hyphen count as the same, so `mr mime` finds `mr-mime`), shown 20 at a time as you scroll; a new query starts again from 20. If nothing matches, the page shows «Покемонів за даним іменем не знайдено.». If the full list fails, the page shows a retry button.
- Type tabs before the cards include «Усі» and every Pokémon type returned by `GET https://pokeapi.co/api/v2/type?limit=100000`, with per-type details loaded once. Placeholder type resources with no Pokémon are omitted. A selected type filters the whole catalog, keeps any name query, combines both filters, and shows only Pokémon attached to that type; a Pokémon with multiple types appears under each matching type. Changing type starts again from 20 results without resetting the name query.
- After you scroll down, a semi-transparent (70% opacity, fully opaque on hover) Poké Ball button appears in the bottom-right corner. It spins on hover and scrolls smoothly back to the top (instantly if the system asks for reduced motion). While the page scrolls up, the ball spins counterclockwise. After the click, keyboard focus moves to the page heading.
- PokeAPI has no Ukrainian names. The first 151 come from a dictionary of common fan names (`src/data/ukrainianNames.ts`); the rest are transliterated (`src/utils/transliterate.ts`). A form such as `venusaur-mega` uses the dictionary name of its base: «Венузавр-мега».
- The Pokémon ID comes from each result's URL. The image is the official artwork from the [PokeAPI/sprites](https://github.com/PokeAPI/sprites) repository.
- While data loads, the page shows a loading indicator. If the request fails, returns a non-2xx status or takes longer than 10 seconds, the page shows an error message with a retry button.
- If a card image fails to load, the card tries the images of earlier Pokémon with the same base name, nearest first (for `pikachu-belle`: `pikachu-rock-star`, then `pikachu`). If none loads, it shows a placeholder.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server. |
| `npm test` | Run the tests once. |
| `npm run lint` | Run oxlint. |
| `npm run build` | Type-check and build to `dist/`. |
| `npm run preview` | Serve the production build. |

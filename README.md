# Pokémon catalog

A page that shows the first 20 Pokémon from [PokeAPI](https://pokeapi.co/docs/v2) as cards with an image and a name.

Stack: Vite, React, TypeScript, Tailwind CSS. Tests: Vitest and React Testing Library.

## How it works

- One request: `GET https://pokeapi.co/api/v2/pokemon?limit=20`.
- The Pokémon ID comes from each result's URL. The image is the official artwork from the [PokeAPI/sprites](https://github.com/PokeAPI/sprites) repository.
- While data loads, the page shows a loading indicator. If the request fails, returns a non-2xx status or takes longer than 10 seconds, the page shows an error message.
- If a card image fails to load, the card shows a placeholder.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server. |
| `npm test` | Run the tests once. |
| `npm run lint` | Run oxlint. |
| `npm run build` | Type-check and build to `dist/`. |
| `npm run preview` | Serve the production build. |

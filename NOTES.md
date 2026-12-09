# Notes

## Feature 1

### Prompt

Створи сторінку-каталог з картками покемонів.
Дані бери з PokeAPI.
Документація API: https://pokeapi.co/v2.
Стек: Vite + React і Tailwind CSS.
Готово, коли на сторінці є 20 карток із картинкою і назвою, поки дані завантажуються, видно індикатор завантаження, повідомлення про помилку виводиться якщо не вдалось отримати дані.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Pokémon catalog page (Vite + React + TypeScript + Tailwind CSS)

##### Context

The repo `C:\claude-playground\catalog-poke` has only `NOTES.md` and one commit on `main`. We need a catalog page with 20 Pokémon cards (image + name) from PokeAPI, a loading indicator, and an error message when the fetch fails.

Answers from the user:
- UI text language: Ukrainian.
- Images: 1 request to the list, image URL built from the ID.
- Code language: TypeScript.
- Tests: yes, Vitest + React Testing Library.

##### Step 0: NOTES.md

Before any code, add the section `## Feature 1` to `NOTES.md` with subsections:
- `### Prompt`: the prompt, unchanged.
- `### Plan changes`: what the user asked to change in the plan (in Ukrainian), or `None`.
- `### Plan`: this approved plan, unchanged, with every heading 3 levels lower (`#` → `####`, `##` → `#####`, `###` → `######`).

##### Step 1: Scaffold the project

1. Run `npm create vite@latest` with the `react-ts` template in a temp folder in the scratchpad, because the repo folder is not empty. Copy the generated files into the repo root. Do not overwrite `NOTES.md` or `.git`.
2. `npm install`.
3. Remove the template demo content (counter, logos, `App.css`, `src/assets/react.svg`, `public/vite.svg` if unused).

##### Step 2: Tailwind CSS

- Install `tailwindcss` and `@tailwindcss/vite` (Tailwind v4, the current official way for Vite).
- Add the `tailwindcss()` plugin to `vite.config.ts`.
- Replace `src/index.css` with `@import "tailwindcss";`.
- Check the installed versions and the official Tailwind docs before the setup.

##### Step 3: Data layer

File `src/api/pokemon.ts`:
- `API_URL = "https://pokeapi.co/api/v2/pokemon?limit=20"`.
- Type `Pokemon = { id: number; name: string; imageUrl: string }`.
- `fetchPokemonList(signal?: AbortSignal): Promise<Pokemon[]>`:
  - `fetch` the list. If `!response.ok`, throw an `Error`.
  - For each `{ name, url }` in `results`, take the ID from the URL (`/pokemon/25/` → `25`).
  - `imageUrl = https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{id}.png`.

##### Step 4: UI

- `src/hooks/usePokemonList.ts`: state `{ status: "loading" | "error" | "success", data, error }`. Loads in `useEffect` with `AbortController`, so React StrictMode double-run does not cause a false error.
- `src/components/PokemonCard.tsx`: card with `<img>` (`alt` = name, `loading="lazy"`, fixed size) and the name with a capital first letter.
- `src/components/Loader.tsx`: spinner + text «Завантаження…», `role="status"`.
- `src/components/ErrorMessage.tsx`: text «Не вдалося завантажити покемонів. Спробуйте пізніше.», `role="alert"`.
- `src/App.tsx`: title «Каталог покемонів», then Loader, ErrorMessage, or a responsive grid (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5`) with 20 cards.
- `index.html`: `lang="uk"`, `<title>Каталог покемонів</title>`.

##### Step 5: Tests

- Dev dependencies: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.
- `vite.config.ts`: `test: { environment: "jsdom", setupFiles: "./src/setupTests.ts" }`.
- `package.json` script: `"test": "vitest run"`.
- `src/App.test.tsx` with a mocked `fetch`:
  1. Shows the loading indicator while the request is pending.
  2. Shows 20 cards with images and names after success.
  3. Shows the error message when `fetch` rejects.
  4. Shows the error message when the response is not `ok` (for example 500).
- `src/api/pokemon.test.ts`: ID and image URL built correctly from the list URL.

##### Verification

1. `npm run lint`, `npx tsc -b`, `npm test`, `npm run build`: all must pass.
2. Start `npm run dev` in the background.
3. Claude in Chrome, in a new tab, at the dev server URL:
   - Screenshot of the page.
   - With JavaScript count the cards (expected 20) and check every `<img>` has `complete && naturalWidth > 0`.
   - Read the console messages and list any errors.
   - Try to see the loading indicator on reload. It may be too fast to see; then I report that it was checked only by tests.
   - The error state in the real browser is hard to cause without changing code; it is checked by tests. I report that.
4. Stop the dev server.

##### Decisions

- The prompt gives `https://pokeapi.co/v2` as the docs URL. The real docs are at `https://pokeapi.co/docs/v2`, the API base is `https://pokeapi.co/api/v2`. I use those.
- The first 20 Pokémon (`limit=20`, no offset). No pagination.
- Images come from `raw.githubusercontent.com` (the PokeAPI sprites repo), not from `pokeapi.co`.
- No commit. The user commits after review.

### Code review

**Перший запуск /code-review:** 7 дрібних зауважень (nit), важливих багів немає.

1. `src/components/PokemonCard.tsx`: якщо картинка не завантажилась, видно зламане зображення без пояснення. Рішення: виправити. Зроблено: заглушка «Зображення недоступне».
2. `src/hooks/usePokemonList.ts`: причина помилки губиться, `error` ніде не читається і не логується. Рішення: виправити. Зроблено: `console.error`.
3. `src/api/pokemon.ts`: у запиту немає тайм-ауту, індикатор може крутитися вічно. Рішення: виправити. Зроблено: тайм-аут 10 с.
4. `src/api/pokemon.ts`: один неправильний URL у відповіді ламає весь каталог. Рішення: виправити. Зроблено: такий запис пропускається з `console.warn`.
5. `src/hooks/usePokemonList.ts`: гілка успіху не перевіряє `signal.aborted`, а гілка помилки перевіряє. Рішення: виправити. Зроблено.
6. `src/App.test.tsx`: тест на відповідь 500 не перевіряє текст повідомлення. Рішення: виправити. Зроблено.
7. `README.md`: README від шаблону Vite. Рішення: виправити. Зроблено: README описує проєкт і скрипти.

**Другий запуск /code-review:** 4 зауваження: 1 important, 1 pre_existing, 2 nit.

1. important, `src/api/pokemon.ts`: `AbortSignal.any` немає в частині браузерів, які підтримує типова ціль збірки Vite 8 (Chrome 111+, Safari 16.4+). Там сторінка завжди показує помилку. Рішення: виправити. Зроблено: власний `AbortController` без `AbortSignal.any`.
2. pre_existing, `src/App.tsx`: порожній список показує лише заголовок. Рішення: виправити і показувати «Покемонів не знайдено.». Зроблено.
3. nit, `src/api/pokemon.ts`: відповідь 200 без `results` дає незрозумілий `TypeError`. Рішення: виправити. Зроблено: зрозуміла помилка.
4. nit, `src/api/pokemon.ts`: код робить більше, ніж затверджений план у NOTES.md (тайм-аут, пропуск записів, заглушка картинки). Рішення: у коді нічого не змінювати.

### After review

1. Виправити всі 7 зауважень першого запуску /code-review.
2. Виправити зауваження 1, 2 і 3 другого запуску /code-review.
3. Для зауваження 2 показувати «Покемонів не знайдено.».
4. Для зауваження 4 у коді нічого не змінювати.

### Browser check

Кліків і введення тексту не було. Усі перевірки — у Chrome на `http://localhost:5173/`.

**Після реалізації:**
- Відкрив сторінку в новій вкладці, через 2 с порахував через JavaScript: 20 карток, від Bulbasaur до Raticate; усі 20 картинок завантажились; заголовок вкладки і `h1` — «Каталог покемонів»; індикатора і помилки немає.
- Зробив скриншот: сітка карток з картинками і назвами.
- Прочитав помилки консолі: помилок немає.
- Перезавантажив сторінку і одразу перевірив індикатор: його вже не було, на сторінці 20 карток. Індикатор завантаження в браузері не побачив.
- Після перезавантаження прочитав консоль: лише `[vite] connecting…` і `[vite] connected.`.
- Після перезавантаження прочитав мережеві запити: один запит до PokeAPI скасовано (`ERR_ABORTED`, подвійний запуск у StrictMode), другий повернув 200.

**Після виправлень першого рев'ю:**
- Відкрив сторінку, через 2 с перевірив через JavaScript: 20 карток, 20 картинок завантажились, заглушок «Зображення недоступне» немає, помилки немає.
- Прочитав консоль: лише `[vite] connecting…` і `[vite] connected.`.
- Прочитав мережеві запити: запити до PokeAPI не записались, бо відстеження почалось після завантаження.

**Після виправлень другого рев'ю:**
- Відкрив сторінку, увімкнув відстеження, перезавантажив, через 2 с перевірив через JavaScript: 20 карток, 20 картинок завантажились; немає «Покемонів не знайдено.», помилки й індикатора.
- Прочитав консоль: лише `[vite] connecting…` і `[vite] connected.`.
- Прочитав мережеві запити: один запит до PokeAPI скасовано (`ERR_ABORTED`), другий повернув 200.
- Зробив скриншот: сітка карток з картинками і назвами.

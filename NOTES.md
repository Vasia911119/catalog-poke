# Notes

## Deployment

GitHub Pages: https://vasia911119.github.io/catalog-poke/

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

## Feature 2

### Prompt

Додай над каталогом поле пошуку за іменем.
Коли нічого не знайдено, сторінка показує повідомлення про це.
Готово, коли на сторінці відображаються знайдені покемони згідно запиту і напис покемонів за даним іменем не знайдено - коли не знайдено.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

1. Показувати імена покемонів українською мовою.
2. Пошук має працювати і з українськими іменами, якщо це можливо.

### Plan

#### Plan: Search by name and Ukrainian names

##### Context

The catalog shows the first 20 Pokémon from PokeAPI with English names. The user wants:
- a search field above the catalog that filters by name;
- the message «Покемонів за даним іменем не знайдено.» when nothing matches;
- Pokémon names shown in Ukrainian, and search by Ukrainian names too.

PokeAPI has no Ukrainian names: its language list has 14 languages, no `uk` and no `ru` (checked `/api/v2/language` and `/api/v2/pokemon-species/25`). There is no official Ukrainian localization of Pokémon.

Answers from the user:
- Search scope: all Pokémon in the API, not only the 20 shown.
- Match: part of the name, case-insensitive, leading and trailing spaces ignored.
- Message text: «Покемонів за даним іменем не знайдено.».
- Ukrainian names: a hand-written dictionary for the first 151 Pokémon (common fan names); transliteration for the rest.
- Card: Ukrainian name as the title, the English name below it in small grey text.

##### Step 0: NOTES.md

Before any code, add the section `## Feature 2` to `NOTES.md` (after Feature 1) with subsections:
- `### Prompt`: the prompt, unchanged.
- `### Plan changes`: what the user asked to change in the plan (in Ukrainian), or `None`.
- `### Plan`: this approved plan, unchanged, with every heading 3 levels lower (`#` → `####`, `##` → `#####`, `###` → `######`).

##### Step 1: Ukrainian names

- New `src/data/ukrainianNames.ts`: `Record<string, string>` from the English API name to the Ukrainian name for the 151 Pokémon of generation 1 (`bulbasaur: 'Бульбазавр'`, `charmander: 'Чармандер'`, `pikachu: 'Пікачу'`, …). Names are common fan names, not official.
- New `src/utils/transliterate.ts`: `transliterate(name: string): string`. Latin → Cyrillic by simple rules: digraphs first (`sh`→ш, `ch`→ч, `zh`→ж, `kh`→х, `ts`→ц, `ph`→ф, `th`→т, `ck`→к, `qu`→кв, `oo`→у, `ee`→і, `ya`→я, `yu`→ю), then single letters (`a`→а, `e`→е, `i`→і, `y`→і, `g`→г, `h`→х, `j`→дж, `w`→в, `x`→кс, `c`→к, `q`→к, …). Hyphens and digits stay.
- `getUkrainianName(name)`: dictionary value if present, else `transliterate(name)`; first letter capitalized.

##### Step 2: Data layer — load all names in one request

`src/api/pokemon.ts`:
- Change `API_URL` to `https://pokeapi.co/api/v2/pokemon?limit=100000` (about 1350 entries, one small JSON response). Timeout, abort, ID parsing and skipping bad URLs stay as they are.
- Add `ukName: string` to the `Pokemon` type; fill it with `getUkrainianName(name)` in `fetchPokemonList`.
- Add `export const PAGE_SIZE = 20`.
- Add a pure function `filterPokemonByName(list: Pokemon[], query: string): Pokemon[]`: `query.trim().toLowerCase()`; empty query → `list` unchanged; else items whose `name` or `ukName.toLowerCase()` contains the query.

The full list is loaded once at page start. Typing makes no requests.

##### Step 3: UI

- New `src/components/SearchInput.tsx`: controlled `<input type="search">` with a visible `<label>` «Пошук за іменем», placeholder «Наприклад, Пікачу або pikachu», centered, `max-w-md`, styles matching the cards.
- `src/components/PokemonCard.tsx`: `h2` = `ukName`; below it `<p>` with the capitalized English name (`text-sm text-slate-500`); `img alt` = `ukName`.
- `src/App.tsx`:
  - `const [query, setQuery] = useState('')`.
  - On `success`: `SearchInput` between the `h1` and the grid.
  - `visible = query.trim() === '' ? data.slice(0, PAGE_SIZE) : filterPokemonByName(data, query)`.
  - `data.length === 0` → keep «Покемонів не знайдено.».
  - `data.length > 0 && visible.length === 0` → «Покемонів за даним іменем не знайдено.».
  - Else the grid with `visible`.
  - Loading and error states stay as now; no search field in them.

##### Step 4: Tests

`src/App.test.tsx` (`fireEvent.change`; `@testing-library/user-event` is not installed):
- Existing tests that look for `Pokemon-1` as the image `alt` and heading: update them to the transliterated name `Покемон-1`, and check `Pokemon-1` as the English line. This test checks behavior the user asked to change.
- New tests:
  1. 25 entries in the mock, no query → 20 cards.
  2. Query matches entry 25 (outside the first 20) → its card is shown.
  3. Query in another case and with spaces → matching cards shown.
  4. Query in Ukrainian (a dictionary name, e.g. `пікачу`, with `pikachu` in the mock) → the card is shown.
  5. Query with no match → «Покемонів за даним іменем не знайдено.», no list.
  6. Clearing the query → 20 cards again.

Unit tests:
- `src/api/pokemon.test.ts`: `filterPokemonByName` (empty query, substring, case, trim, English and Ukrainian match, no match); `ukName` is filled in `fetchPokemonList`.
- `src/utils/transliterate.test.ts`: a few names (`pikachu`→`пікачу`, `charizard`→`чарізард`, a hyphen name, a digit name); `getUkrainianName` prefers the dictionary over transliteration.

##### Step 5: README

Update `README.md` lines 3 and 9: one request loads the full list, the page shows the first 20, it has search by English or Ukrainian name, Ukrainian names come from a dictionary (151) or transliteration.

##### Verification

1. `npm run lint`, `npx tsc -b`, `npm test`, `npm run build`: all must pass.
2. Start `npm run dev` in the background.
3. Claude in Chrome, new tab, dev server URL:
   - Screenshot without a query: 20 cards with Ukrainian names and English names below, the search field above them.
   - `saur` → Бульбазавр, Івізавр, Венузавр (and other matches). Count cards with JavaScript.
   - `пікачу` → the Pikachu card (number 25, outside the first 20).
   - `PIKA` → case-insensitive match works.
   - A name outside the dictionary (e.g. `lucario`) → card with a transliterated name.
   - `zzzz` → «Покемонів за даним іменем не знайдено.», screenshot.
   - Clear the field → 20 cards again.
   - Read the console and list any errors; read the network requests (one request with `limit=100000`, status 200).
4. Stop the dev server.

##### Decisions

- One request with `limit=100000` instead of `limit=20`. One loading state, one error state. Cost: a larger first response.
- Without a query the page shows only the first 20, as in Feature 1. With a query all matches are shown, no limit. A short query can show hundreds of cards; images are lazy-loaded.
- The dictionary is keyed by the English API name. Forms of generation 1 Pokémon (e.g. `charizard-mega-x`) are not in it and get transliteration.
- Transliteration is rough. Some names will read oddly; it is a fallback, not a translation.
- Alternate forms (IDs 10001+) are in the list; some may have no image and show the existing placeholder «Зображення недоступне».
- No normalization of spaces vs hyphens or of apostrophe variants.
- UI text in Ukrainian, like the existing UI.
- No commit. The user commits after review.

### Code review

**Перший запуск /code-review:** 4 зауваження: 1 important, 3 nit.

1. important, `src/api/pokemon.ts`: форми покемонів 1-го покоління не беруть назву зі словника, а транслітеруються (`venusaur-mega` → «Венусаур-мега» замість «Венузавр-мега»). Пошук «Венузавр» не знаходить форму. Рішення: виправити. Зроблено: словникова назва для частини до дефіса, решта транслітерується («Венузавр-мега»).
2. nit, `src/api/pokemon.ts`: у повному списку ~300 альтернативних форм з ID понад 10000, частина без картинки. Рішення: якщо немає картинки, брати її з найближчого попереднього запису з тією ж назвою. Зроблено: картка пробує картинки попередніх записів з тією ж базовою назвою, від найближчого, потім показує заглушку.
3. nit, `src/api/pokemon.ts`: запит тепер ~1350 записів, а тайм-аут лишився 10 с; на повільному зв'язку каталог може не завантажитись (гіпотеза рев'ю, не виміряно). Рішення: лінива загрузка — вантажити з API лише потрібну кількість і догружати. Зроблено: каталог вантажить по 20 (`limit=20&offset=N`) під час прокрутки; повний список вантажиться одним запитом лише при першому введенні в пошук.
4. nit, `src/utils/transliterate.ts`: транслітерація не дає `ї`, `є`, `й`. Рішення: виправити. Зроблено: `ye`→є, `yo`→йо, `yi`→ї на початку слова або після голосної, `y` після голосної → й.

**Другий запуск /code-review:** 6 зауважень: 2 important, 1 pre_existing, 3 nit.

1. important, `src/hooks/usePokemonPages.ts`: наступний зсув рахувався за відфільтрованими записами; пропущені записи давали дублі карток або зупинку догрузки. Рішення: виправити. Зроблено: зсув рахується за кількістю записів від API, тригер перестворюється після кожної сторінки.
2. important, `src/components/PokemonCard.tsx`: номер картинки зберігався при зміні списку запасних картинок (перехід між пошуком і каталогом), картка могла показати заглушку. Рішення: виправити. Зроблено: при зміні списку картка починає з власної картинки.
3. pre_existing, `src/App.tsx`: якщо перша сторінка не завантажилась, немає повтору і пошуку. Рішення: виправити. Зроблено: кнопка «Спробувати ще», текст помилки «Не вдалося завантажити покемонів.».
4. nit, `src/api/pokemon.ts`: пошук з пробілом не знаходить імена з дефісом (`mr mime`). Рішення: виправити. Зроблено: пробіл і дефіс рівнозначні.
5. nit, `src/components/ScrollToTopButton.tsx`: після кліку з клавіатури фокус губиться, бо кнопка зникає. Рішення: виправити. Зроблено: фокус переходить на заголовок сторінки.
6. nit, `src/utils/transliterate.ts`: `porygon-z` вважається формою Porygon («Порігон-з», запасна картинка від Porygon). Рішення: лишити.

### After review

1. Перший запуск: виправити зауваження 1.
2. Перший запуск, зауваження 2: якщо немає картинки, брати її з найближчого попереднього запису з тією ж назвою.
3. Перший запуск, зауваження 3: зробити ліниву загрузку — вантажити з API лише потрібну кількість і догружати.
4. Перший запуск: виправити зауваження 4.
5. Для пошуку при лінивій загрузці: вантажити повний список імен, коли користувач уперше вводить запит.
6. Другий запуск: виправити зауваження 1, 2, 3, 4 і 5.
7. Другий запуск: зауваження 6 лишити.

### Browser check

Усі перевірки — у Chrome на `http://localhost:5173/`, у новій вкладці.

**Після реалізації пошуку й українських імен:**
- Відкрив сторінку, зробив скриншот: 20 карток з українськими іменами й англійськими під ними, поле пошуку над сіткою; картинка Бластойза ще вантажилась.
- Клікнув у поле, ввів `saur`: 5 карток — Бульбазавр, Івізавр, Венузавр, Венусаур-мега, Венусаур-гмакс.
- Ввів `пікачу`: 17 карток, перша «Пікачу / Pikachu», решта — форми Pikachu.
- Ввів `PIKA`: 17 карток, перша «Пікачу».
- Ввів `lucario`: 3 картки — «Лукаріо», «Лукаріо-мега», «Лукаріо-мега-з».
- Ввів `zzzz`, зробив скриншот: карток немає, напис «Покемонів за даним іменем не знайдено.».
- Клікнув «×» у полі: 20 карток від «Бульбазавр» до «Ратікейт», напису немає.
- Прочитав консоль: лише `[vite] connecting...` і `[vite] connected.`.
- Перезавантажив сторінку, прочитав мережу: запит `limit=100000` один раз скасовано (`ERR_ABORTED`), другий повернув 200; помилок у консолі немає.

**Після нескінченної прокрутки:**
- Відкрив сторінку: 20 карток, тригер догрузки є.
- Прокрутив колесом униз: 40 карток, остання «Віглітаф».
- Прокрутив ще раз: 60 карток, остання «Поліваг».
- Клікнув за координатами в поле і ввів `a`: клік не потрапив у поле, текст не ввівся, лишилось 60 карток.
- Клікнув у поле через пошук елемента, ввів `a`: 20 карток, тригер є.
- Прокрутив униз: 40 карток.
- Прочитав консоль: помилок немає.

**Після кнопки прокрутки вгору:**
- Відкрив сторінку: прокрутка 0, кнопки немає.
- Прокрутив униз: прокрутка 378 px, кнопки немає.
- Прокрутив ще: прокрутка 1378 px, кнопка 56×56 px у правому нижньому куті, 24 px від низу, 39 px від правого краю вікна.
- Навів курсор на кнопку: анімація `spin` (1 с, безкінечно), кут повороту за 300 мс змінився; на збільшеному скриншоті — покебол.
- Клікнув кнопку, записав прокрутку по кадрах: з 1376 до 0 за ~580 мс, 36 кадрів, зі сповільненням у кінці; кнопка зникла.
- Прочитав консоль: помилок немає.

**Після напівпрозорості й обертання при прокрутці вгору:**
- Прокрутив униз двічі: прокрутка 1378 px, непрозорість кнопки 0.7, анімації немає; на збільшеному скриншоті покебол блідіший.
- Прокрутив колесом угору: з 1378 до 1078 px, анімація `spin` у напрямку `reverse` ~150 мс.
- Клікнув кнопку курсором і записав кадри: кадрів записалось мало, видно лише обертання від наведення; прокрутка дійшла до 0.
- Прокрутив до 1400 px через JavaScript з `behavior: 'instant'` і хотів клікнути: кнопку не знайдено, помилка в моєму скрипті.
- Прокрутив до 1400 px через JavaScript: кнопка є.
- Клікнув кнопку через JavaScript, записував стан кожні 40 мс: з 88 до 243 мс `spin/reverse`, на 333 px кнопка зникла, на ~640 мс прокрутка 0.
- Прочитав консоль: помилок немає.

**Після повної непрозорості при наведенні:**
- Прокрутив униз двічі: прокрутка 1378 px, непрозорість 0.7.
- Навів курсор на кнопку: непрозорість 1, обертання є, перехід `opacity, box-shadow`; на збільшеному скриншоті кольори яскраві.
- Відвів курсор: непрозорість 0.7.
- Прочитав консоль: помилок немає.

**Після виправлень першого рев'ю:**
- Відкрив сторінку: 20 карток, остання «Ратікейт», тригер є.
- Перезавантажив, прочитав мережу: запит `limit=20&offset=0` один раз скасовано (`ERR_ABORTED`), другий повернув 200; у консолі лише повідомлення Vite.
- Прокрутив униз: 40 карток, остання «Віглітаф»; запит `limit=20&offset=20` повернув 200.
- Клікнув у поле, ввів `венузавр`: «Венузавр», «Венузавр-мега», «Венузавр-гмакс» з картинками 3, 10033, 10195; один запит `limit=100000` повернув 200.
- Ввів `pikachu`, прокрутив до кожної картки: 17 карток, усі власні картинки завантажились; 16 запитів картинок повернули 200.
- Ввів `totem`: 12 карток, усі власні картинки завантажились.
- Ввів `pikachu-belle`, тричі імітував подію `error` картинки через JavaScript: 10081 → 10080 → 25 → «Зображення недоступне».
- Прочитав консоль: помилок немає.
- Ввів `райкв`: «Райкваза», «Райкваза-мега».

**Після виправлень другого рев'ю:**
- Відкрив сторінку, прочитав консоль: лише повідомлення Vite.
- Клікнув у поле, ввів `mr mime`: «Містер Майм / Mr-mime», «Містер Майм-галар / Mr-mime-galar».
- Очистив поле (потрійний клік і Delete), прокрутив униз двічі: прокрутка 1378 px, 60 карток, кнопка є.
- Поставив фокус на кнопку через JavaScript, натиснув Enter: прокрутка 0, кнопка зникла, фокус на заголовку «Каталог покемонів».
- Натиснув Tab: фокус у полі пошуку.
- Прочитав консоль: помилок немає.

## Feature 3

### Prompt

Додай перемикач світлої і темної теми.
Вибрана тема зберігається після перезавантаження сторінки.
Готово, коли є перемикач теми зверху в правій частині, після перезавантаження сторінки обрана тема залишається, при перемиканні на темну  тему кольори всіх елементів змінюються на темні.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Light / dark theme switcher

##### Context

The catalog has only a light look: Tailwind v4 classes (`bg-slate-100`, `bg-white`, `text-slate-900`, …) in `App.tsx` and the components. The user wants a theme switcher at the top right. The chosen theme must stay after a page reload. In the dark theme all elements must change to dark colors.

Answers from the user:
- First visit (no saved choice): theme from the system (`prefers-color-scheme`). After the user clicks, the saved choice wins.
- Switcher: round button with a sun or moon icon.
- Position: in the title row, at the right; it scrolls with the page (not fixed).
- The poké ball button «Прокрутити вгору»: darker colors in the dark theme.

##### Step 0: NOTES.md

Before any code, add the section `## Feature 3` to `NOTES.md` (after Feature 2) with subsections:
- `### Prompt`: the prompt, unchanged.
- `### Plan changes`: what the user asked to change in the plan (in Ukrainian), or `None`.
- `### Plan`: this approved plan, unchanged, with every heading 3 levels lower (`#` → `####`, `##` → `#####`, `###` → `######`).

##### Step 1: Theme logic

New `src/utils/theme.ts`:
- `type Theme = 'light' | 'dark'`, `THEME_STORAGE_KEY = 'theme'`.
- `getInitialTheme(): Theme`: the value from `localStorage` if it is `'light'` or `'dark'`; else `'dark'` if `window.matchMedia?.('(prefers-color-scheme: dark)').matches`, else `'light'`. `localStorage` access in `try/catch` (it can throw in private mode).
- `applyTheme(theme)`: `document.documentElement.classList.toggle('dark', theme === 'dark')` and `document.documentElement.style.colorScheme = theme` (native scrollbar and the search field's clear button follow the theme).
- `saveTheme(theme)`: `localStorage.setItem` in `try/catch`.

`src/index.css`: add `@custom-variant dark (&:where(.dark, .dark *));` so `dark:` classes depend on the `dark` class on `<html>`, not only on the system setting (Tailwind v4 way; `@custom-variant` exists in the installed `tailwindcss` 4.3.5).

`index.html`: a small inline `<script>` in `<head>` with the same logic as `getInitialTheme` + `applyTheme`. It runs before the page paints, so a reload in the dark theme does not flash white.

##### Step 2: Switcher component

New `src/components/ThemeToggle.tsx`:
- `const [theme, setTheme] = useState(getInitialTheme)`; `useEffect` → `applyTheme(theme)`.
- On click: switch the theme and `saveTheme` it. The choice is saved only on click, so before the first click the theme follows the system.
- `<button type="button">`, round, 40×40 px, `aria-label` and `title`: «Увімкнути темну тему» in the light theme, «Увімкнути світлу тему» in the dark theme. Inline SVG icon: moon in the light theme, sun in the dark theme (`aria-hidden`). Focus ring like the other buttons.

`src/App.tsx`: wrap the `h1` in a header row `mx-auto mb-8 grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center`: empty cell, `h1` in the center (unchanged text and `ref`), `ThemeToggle` in the right cell (`justify-self-end`). The `mb-8` moves from the `h1` to the row.

##### Step 3: Dark colors

Add `dark:` classes next to the existing ones. Light colors stay unchanged.
- `App.tsx`: `main` `dark:bg-slate-900`; `h1` `dark:text-slate-100`; the two «не знайдено» texts `dark:text-slate-400`.
- `PokemonCard.tsx`: card `dark:bg-slate-800 dark:ring-slate-700`; image placeholder `dark:bg-slate-700 dark:text-slate-400`; `h2` `dark:text-slate-100`; English name `dark:text-slate-400`.
- `SearchInput.tsx`: label `dark:text-slate-300`; input `dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700 dark:placeholder:text-slate-500 dark:focus:ring-slate-500`.
- `Loader.tsx`: text `dark:text-slate-400`; spinner track `dark:border-slate-700` (red part stays).
- `RetryMessage.tsx`: box `dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900`; button `dark:bg-slate-800 dark:text-red-300 dark:ring-red-800 dark:hover:bg-red-950`.
- `ScrollToTopButton.tsx`: move SVG colors from `fill`/`stroke` attributes to classes: red half `fill-red-500 dark:fill-red-700`; white parts `fill-white dark:fill-slate-400`; outline and band `stroke-slate-800 fill-slate-800 dark:stroke-slate-950 dark:fill-slate-950`; focus ring `dark:ring-slate-500`.

##### Step 4: Tests

New `src/components/ThemeToggle.test.tsx` (clear `localStorage` and the `dark` class on `<html>` after each test; stub `matchMedia` with `vi.stubGlobal`, as in `ScrollToTopButton.test.tsx`):
1. No saved value, system light → no `dark` class, label «Увімкнути темну тему».
2. No saved value, system dark → `dark` class, label «Увімкнути світлу тему».
3. No `matchMedia` (jsdom default) → light theme, no error.
4. Saved `'dark'` with system light → dark theme (saved value wins).
5. Invalid saved value → ignored, system theme used.
6. Click → `dark` class toggles, label changes, `localStorage` has the new value; second click → back.
7. Before any click nothing is written to `localStorage`.

`src/App.test.tsx`: one test that the title row has the button «Увімкнути темну тему». Existing tests stay as they are.

##### Verification

1. `npm run lint`, `npx tsc -b`, `npm test`, `npm run build`: all must pass.
2. Start `npm run dev` in the background.
3. Claude in Chrome, new tab, dev server URL:
   - Screenshot in the light theme: button at the top right of the title row.
   - Click the button: screenshot; with JavaScript check `<html>` has `dark`, `localStorage.theme === 'dark'`, and read computed `background-color` of `main`, a card, the search field, the card title.
   - Reload: the dark theme stays (class, colors, screenshot).
   - Scroll down: the poké ball button in dark colors (zoomed screenshot).
   - Type `zzzz`: the «не знайдено» text is light on dark.
   - Click again → light theme; reload → light theme stays.
   - Read the console and list any errors.
4. Not checked in the browser (only by tests): system-theme default on first visit (the Chrome theme cannot be switched from here; it can be emulated in DevTools only), the error/retry box in the dark theme (hard to cause without changing code), the loader in the dark theme (too fast to see).
5. Stop the dev server.

##### Decisions

- Theme is set by the `dark` class on `<html>`, not by `prefers-color-scheme` alone, because the user's choice must override the system.
- Inline script in `index.html` duplicates a few lines of `theme.ts` to avoid a white flash on reload. Cost: the same logic in two places.
- The choice is saved only after a click. Before it, the page follows the system setting at load time (not live while the page is open).
- `localStorage` key `theme`.
- UI text in Ukrainian, like the existing UI.
- No commit. The user commits after review.

### Code review

**Перший запуск /code-review:** 3 зауваження, усі nit; блокувальних багів немає.

1. nit, `src/App.tsx`: у сітці заголовка `grid-cols-[1fr_auto_1fr]` ліва порожня колонка може стиснутися до 0 px, а права займає 40 px під кнопку; на екрані 320 px заголовок може перенестися або зсунутися від центру (гіпотеза рев'ю, у браузері не перевірено). Рішення: виправити. Зроблено: обидві бічні колонки мають ширину не менше 2.5rem (`minmax(2.5rem,1fr)`).
2. nit, `src/components/ThemeToggle.tsx`: друга відкрита вкладка не міняє тему, коли її змінили в іншій вкладці; немає слухача події `storage`. Рішення: виправити. Зроблено: слухач `storage`; при зміні ключа `theme` вкладка бере нову тему, при видаленні ключа або очищенні сховища — системну; інші ключі ігноруються.
3. nit, `src/App.test.tsx`: тести App не очищають після себе стан `<html>` (`colorScheme`, клас `dark`) і `localStorage`, на відміну від `ThemeToggle.test.tsx`. Рішення: виправити через `src/setupTests.ts`. Зроблено: спільний `afterEach` очищає `localStorage`, клас `dark` і `colorScheme`; окремий `afterEach` з `ThemeToggle.test.tsx` прибрано.

### After review

1. Зробити, щоб усі змінені й незакомічені файли були доступні для автоматичного рев'ю.
2. Виправити всі три зауваження /code-review.
3. Третє зауваження виправити через `setupTests`.

### Browser check

Усі перевірки — у Chrome на `http://localhost:5173/`, у новій вкладці.

**Після реалізації:**
- Відкрив сторінку, через 2 с перевірив через JavaScript: тема світла (системна світла, збереженого вибору немає), 20 карток, кнопка «Увімкнути темну тему» 40×40 px угорі праворуч.
- Зробив скриншот: світла тема, кнопка з місяцем у правому кінці рядка заголовка.
- Клікнув перемикач: на `<html>` клас `dark`, `localStorage.theme` = `dark`, кнопка «Увімкнути світлу тему»; фон сторінки `slate-900`, поле пошуку `slate-800`, заголовки світлі; фон картки JavaScript показав білим (гіпотеза: прочитав колір під час `transition`).
- Зробив скриншот: темні фон, картки й поле пошуку, кнопка з сонцем.
- Перезавантажив сторінку: тема лишилась темна, `localStorage.theme` = `dark`, 20 карток, фон картки `slate-800`.
- Прокрутив колесом униз, зробив скриншот: темні картки, покебол у правому нижньому куті.
- Прочитав кольори покебола через JavaScript: червоний `red-700`, замість білого `slate-400`, контур `slate-950`; на збільшеному скриншоті покебол замалий, щоб роздивитись.
- Прокрутив угору через JavaScript, клікнув у поле, ввів `zzzz`: карток немає, напис «Покемонів за даним іменем не знайдено.» світло-сірий (`slate-400`) на темному фоні; на скриншоті хрестик очищення світлий.
- Клікнув перемикач: тема світла, `localStorage.theme` = `light`, кнопка «Увімкнути темну тему».
- Перезавантажив сторінку: тема лишилась світла, фон картки білий, 20 карток.
- Прочитав консоль: лише `[vite] connecting...` і `[vite] connected.`.
- Видалив ключ `theme` з `localStorage` через JavaScript.

**Після виправлень рев'ю:**
- Відкрив сторінку в iframe шириною 320 px, через 1.5 с виміряв через JavaScript: колонки заголовка `40px 193px 40px`, заголовок по центру (зсув 0 px) у 2 рядки, горизонтальної прокрутки немає, кнопка не виходить за край.
- Відкрив сторінку в iframe шириною 375 px і виміряв так само: колонки `40px 248px 40px`, заголовок по центру (зсув 0 px) у 2 рядки, горизонтальної прокрутки немає, кнопка не виходить за край.

## Feature 4

### Prompt

Додай деталі картки, тобто при икліку на картку відкривається модалка з докладними даними про елемент.
Вікно закривається кнопкою, клавішею Esc і кліком поза ним. У вікні немає undefined, null і порожніх полів.
Готово коли при кліку на картку відкривається модалка з докладним вмістом картки, перевірити можна в браузері.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Pokémon details modal

##### Context

A card shows only the image, the Ukrainian name and the English name. The user wants a click on a card to open a modal with detailed data. The modal closes with a button, the Esc key and a click outside it. The modal never shows `undefined`, `null` or empty fields.

Answers from the user:
- Fields: number, Ukrainian and English name, image, types, height, weight, abilities, base experience, base stats. One request to `https://pokeapi.co/api/v2/pokemon/{id}`.
- Language: types and stat names in Ukrainian (hand-written dictionary); abilities in English, as the API gives them.
- Base stats: name, number and a horizontal bar (max 255).

##### Step 0: NOTES.md

Before any code, add the section `## Feature 4` to `NOTES.md` (after Feature 3) with subsections:
- `### Prompt`: the prompt, unchanged.
- `### Plan changes`: what the user asked to change in the plan (in Ukrainian), or `None`.
- `### Plan`: this approved plan, unchanged, with every heading 3 levels lower (`#` → `####`, `##` → `#####`, `###` → `######`).

##### Step 1: Data layer

`src/api/pokemon.ts`:
- Move the timeout + abort + `fetch` + `response.ok` logic of `fetchList` into a private helper `fetchJson(url, signal, timeoutMs): Promise<unknown>`. `fetchList` uses it; its behavior does not change.
- Type `PokemonDetails = { id, types: string[], heightM: number | null, weightKg: number | null, baseExperience: number | null, abilities: { name: string; hidden: boolean }[], stats: { name: string; value: number }[] }`.
- `getDetailsUrl(id)` → `https://pokeapi.co/api/v2/pokemon/{id}`.
- `fetchPokemonDetails(id, signal?, timeoutMs?)`: parses the response defensively. Types sorted by `slot`. Height (decimetres) / 10, weight (hectograms) / 10. A value that is missing, not a number, or not > 0 becomes `null` (`base_experience` is `null` for some forms). Entries without a name are dropped.

New `src/data/ukrainianTerms.ts`:
- `TYPE_NAMES`: the 18 types (`fire` → «Вогняний», `water` → «Водяний», `grass` → «Трав'яний», …).
- `STAT_NAMES`: `hp` → «Здоров'я», `attack` → «Атака», `defense` → «Захист», `special-attack` → «Спец. атака», `special-defense` → «Спец. захист», `speed` → «Швидкість».
- A name not in the dictionary is shown as the capitalized English name, so the field is never empty.

##### Step 2: Image component

Extract the image-with-fallbacks logic from `src/components/PokemonCard.tsx` into `src/components/PokemonImage.tsx` (props: `pokemon`, `fallbackImageUrls`, `size`). The card uses it with 160 px; the modal uses it with a larger size. Card behavior does not change; its existing tests stay.

##### Step 3: Card click

`PokemonCard.tsx`: new prop `onSelect(pokemon)`. The content of the `<li>` goes into a `<button type="button">` (full card area, `cursor-pointer`, focus ring), so the card opens with a mouse, Enter or Space.

`src/App.tsx`: state `selected: { pokemon, fallbackImageUrls } | null`. `renderGrid` passes `onSelect`. When `selected` is set, render `<PokemonDetailsModal>`.

##### Step 4: Modal

New `src/hooks/usePokemonDetails.ts`: loads `fetchPokemonDetails(id)` with an `AbortController`, same pattern as `usePokemonList` (`loading` / `error` / `success`, `retry`).

New `src/components/PokemonDetailsModal.tsx` (custom overlay; jsdom has no `HTMLDialogElement.showModal`, so the native `<dialog>` cannot be tested):
- Fixed overlay `bg-black/50`; panel `role="dialog"`, `aria-modal="true"`, `aria-labelledby` the title; scrolls inside if taller than the window; light and dark colors.
- Closes: button «×» (`aria-label="Закрити"`), `Escape` key (`keydown` listener on `document`), click on the overlay itself (not on the panel).
- On open: focus on the close button, page scroll locked (`overflow: hidden` on `<body>`). Tab stays inside the panel. On close: focus back to the card that opened it, scroll restored.
- Header: Ukrainian name, English name, «№ {id}». Shown at once from the card data.
- While loading: `Loader`. On error: `RetryMessage` «Не вдалося завантажити дані покемона.» with retry.
- On success, each block only if it has data:
  - Types as colored chips.
  - `<dl>`: «Зріст» `0,7 м`, «Вага» `6,9 кг`, «Базовий досвід» `64` (numbers with `uk-UA` format).
  - «Здібності»: list; hidden ability with «(прихована)». Names: hyphen → space, first letter capitalized (`solar-power` → «Solar power»).
  - «Базові характеристики»: name, number, bar width `value / 255`.

##### Step 5: Tests

- `src/api/pokemon.test.ts`: `fetchPokemonDetails` — units, type order by slot, `null` base experience → `null`, missing arrays → empty, entries without name dropped, non-ok response throws.
- New `src/components/PokemonDetailsModal.test.tsx` (stub `fetch`):
  1. Loader, then the data: types and stats in Ukrainian, height, weight, abilities, hidden ability mark.
  2. Response with `base_experience: null`, no abilities → no «Базовий досвід», no «Здібності»; the text has no `undefined`, `null`, `NaN`.
  3. Closes by the button, by `Escape`, by a click on the overlay; does not close by a click inside the panel.
  4. Error → retry → data.
- `src/App.test.tsx`: click a card → dialog with its name and a request to `getDetailsUrl(id)`; close → focus back on the card. Existing tests stay.

##### Verification

1. `npm run lint`, `npx tsc -b`, `npm test`, `npm run build`: all must pass.
2. Start `npm run dev` in the background.
3. Claude in Chrome, new tab, dev server URL:
   - Click the Bulbasaur card: screenshot of the modal; with JavaScript read the dialog text and check it has no `undefined`, `null`, `NaN` and no empty `dd`/list.
   - Close with «×»; open again, press Esc; open again, click outside the panel; each time check the dialog is gone. Click inside the panel: it stays.
   - Open a form card from search (for example `pikachu-belle` or another with `base_experience: null`): empty fields are hidden.
   - Dark theme: screenshot of the modal.
   - Read the console and list any errors; read the network request to `/pokemon/{id}`.
4. Not checked in the browser (only by tests): the error/retry state in the modal (hard to cause without changing code), the loader (likely too fast to see).
5. Stop the dev server.

##### Decisions

- Custom overlay instead of native `<dialog>`, because jsdom cannot run `showModal` in tests.
- Details are not cached: opening the same card again makes a new request (the browser HTTP cache may serve it).
- Ability names stay in English, as the user chose.
- Small refactor in `pokemon.ts` (`fetchJson`) and `PokemonCard.tsx` (`PokemonImage`) to reuse code, without behavior change.
- UI text in Ukrainian, like the existing UI.
- No commit. The user commits after review.

### Code review

**Перший запуск /code-review:** 7 зауважень: 2 important, 4 nit, 1 pre_existing.

1. important, `src/components/PokemonDetailsModal.tsx`: фокус може вийти з модалки на сторінку за нею. Перехоплення Tab працювало лише тоді, коли фокус усередині вікна, а після кліку «Спробувати ще» кнопка зникає і фокус переходить на `<body>`. Рішення: виправити. Зроблено: Tab обробляється на рівні `document`; коли сфокусований елемент зникає, фокус переходить на вікно (`tabIndex={-1}`).
2. important, `src/components/PokemonDetailsModal.tsx`: у Safari після закриття фокус може не повернутися на картку, бо Safari не ставить фокус на кнопку при кліку мишею. Рішення: виправити. Зроблено: картка передає свою кнопку в `onSelect`, `App` передає її в модалку як `returnFocusTo`.
3. nit, `src/components/PokemonDetailsModal.tsx`: коли модалка відкривається, смуга прокрутки зникає і сторінка зсувається вбік (рев'ю оцінило зсув у 15–17 px у Windows). Рішення: виправити. Зроблено: `<body>` отримує відступ праворуч на ширину смуги прокрутки.
4. nit, `src/components/PokemonDetailsModal.tsx`: Esc закриває модалку і під час введення через IME, і тоді, коли інший обробник уже обробив клавішу. Рішення: виправити. Зроблено: при `isComposing` або `defaultPrevented` модалка не закривається.
5. nit, `src/components/PokemonDetailsModal.tsx`: сторінка за модалкою не позначена `inert`, програми читання з екрана можуть до неї дійти. Рішення: виправити. Зроблено: модалка рендериться через портал у `<body>`, решта сторінки отримує `inert`, поки модалка відкрита.
6. nit, `src/components/PokemonDetailsModal.tsx`: ключі списків — назви; якщо API поверне повтор, React покаже попередження про однакові ключі. Номер рядка в рев'ю був неправильний. Рішення: виправити. Зроблено: `fetchPokemonDetails` залишає кожну назву типу, здібності й характеристики один раз, перша перемагає.
7. pre_existing, `src/api/pokemon.ts`: `fetchList` падає з `TypeError`, якщо в `results` є `null`. Номер рядка в рев'ю був неправильний. Рішення: виправити. Зроблено: такі записи пропускаються з `console.warn`.

### After review

1. Зробити, щоб усі змінені й незакомічені файли були доступні для автоматичного рев'ю.
2. Виправити всі зауваження /code-review.

### Browser check

Усі перевірки — у Chrome на `http://localhost:5173/`, у новій вкладці.

**Після реалізації:**
- Відкрив сторінку, зробив скриншот: сітка карток з картинками й іменами.
- Клікнув на картинку Бульбазавра, зробив скриншот: модалка з № 1, «Бульбазавр / Bulbasaur», типами «Трав'яний» і «Отруйний», зростом 0,7 м, вагою 6,9 кг, базовим досвідом 64, здібностями Overgrow і Chlorophyll (прихована), 6 характеристиками зі смужками.
- Прочитав текст модалки через JavaScript: немає `undefined`, `null`, `NaN`, порожніх `dt`, `dd` і `li` немає; фокус на «Закрити»; у `<body>` `overflow: hidden`.
- Клікнув усередині вікна на порожнє місце: модалка лишилась відкритою.
- Клікнув «×»: модалка закрилась, фокус на картці «Бульбазавр», `overflow` прибрано.
- Клікнув картку Чармандера, натиснув Esc: модалка закрилась, фокус на картці «Чармандер».
- Клікнув картку Чармілеона, клікнув поза вікном: модалка закрилась, фокус на картці «Чармілеон».
- Через JavaScript запросив у PokeAPI 4 форми Pikachu і Venusaur: у всіх є базовий досвід, зріст, вага й здібності.
- Через JavaScript запросив у PokeAPI ще 17 ID: форм без даних не знайшов.
- Через JavaScript запросив ще 20 ID: у `clefable-mega` (10278) `base_experience: null`.
- Клікнув у поле пошуку через пошук елемента, ввів `clefable-mega`, зробив скриншот: одна картка «Клефейбл-мега».
- Клікнув картку, прочитав текст модалки через JavaScript: рядка «Базовий досвід» немає, решта полів є; немає `undefined`, `null`, `NaN` і порожніх `dt`, `dd`, `li`.
- Натиснув Esc, клікнув перемикач теми, клікнув картку, зробив скриншот: модалка в темних кольорах.
- Прочитав консоль: лише `[vite] connecting...` і `[vite] connected.`.
- Прочитав мережу: запитів до `/pokemon/{id}` не записано, бо відстеження почалось після них.
- Клікнув «×», знову клікнув картку, прочитав мережу: запит `/pokemon/10278` один раз скасовано (`ERR_ABORTED`), другий повернув 200.
- Через JavaScript надіслав Esc і видалив ключ `theme` з `localStorage`.

**Після центрування хрестика і зміни наведення на картку:**
- Відкрив сторінку, навів курсор на картку Івізавра, через JavaScript прочитав стиль: `scale` 1.05, червона обводка 2 px, тінь; на збільшеному скриншоті видно червону обводку.
- Клікнув картку, виміряв кнопку закриття через JavaScript: кнопка 36×36 px, хрестик 20×20 px, зсув центру 0 px по обох осях.
- Навів курсор на «×», прочитав стиль через JavaScript: `rotate` 180deg, перехід 0,3 с; на збільшеному скриншоті хрестик замалий, щоб роздивитись.
- Прочитав консоль: помилок немає.

**Після виправлення повороту хрестика:**
- Відкрив сторінку, клікнув картку Бульбазавра, прочитав стиль кнопки через JavaScript: перехід `rotate, background-color, color`, тривалість 0.7s.
- Навів курсор на «×», записав кут на кожному кадрі: плавно 0° → 15° → 93° → 149° → 172° до кінця запису; через 1,5 с кут 180°.
- Прочитав консоль: помилок немає.

**Після виправлень рев'ю:**
- Відкрив сторінку, виміряв через JavaScript: смуга прокрутки 15 px, перша картка на x = 376,5 px.
- Клікнув картку Бульбазавра, виміряв через JavaScript: у `<body>` відступ праворуч 15 px і `overflow: hidden`, картка на x = 376,5 px, модалка в `<body>`, `#root` має `inert`, фокус на «Закрити».
- Натиснув Tab тричі: фокус на «Закрити».
- Натиснув Shift+Tab: фокус на «Закрити».
- Натиснув Esc: модалка закрилась, фокус на картці «Бульбазавр», `inert`, відступ і `overflow` прибрано; картка на x = 371 px (гіпотеза: збільшення при наведенні, курсор лишився на картці).
- Прочитав консоль: помилок немає.

## Feature 5

### Prompt

Додай таби перед картками з типами покемонів, до прикладу коли вибрано вогонь, то залишаються лише вогняні покемони і так далі
Готово, коли ти зібрав усі типи покемонів, вивів таби з ними, таби зроби в стилістиці теми покемонів, відповідно відразу варіанти під темну і світлу тему мають бути вмонтовані, також має бути ховер фокус при инаведенні на таби, анімація як з картками.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 5» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Feature 5 — таби за типами покемонів

##### Context

Каталог зараз має пошук за іменем, infinite scroll, картки, modal, світлу/темну тему й анімацію карток. Типи покемонів є в `PokemonDetailsModal`, але не завантажені для карток. Список `Pokemon` не містить `types`.

PokeAPI `GET /api/v2/pokemon` не повертає типи. Типи потрібно зібрати окремо з `GET /api/v2/type?limit=100000` і `GET` type detail. PokeAPI type detail має `pokemon[].pokemon.url`, `pokemon[].pokemon.name`, `pokemon[].slot`. ID покемона можна отримати з `pokemon.url`. Один покемон може мати кілька типів. Його потрібно додати до кожного відповідного типу.

Я read-only перевірив поточний PokeAPI. Зараз API має 21 type resource. Тільки 18 мають `pokemon` list. `stellar`, `unknown`, `shadow` мають `pokemon: []`. Реалізація не буде хардкодити фінальний список. Вона рендерить усі type resources, у яких `pokemon` list не порожній.

Відповіді користувача:

1. Фільтрація має охоплювати **увесь каталог**, не лише завантажені картки.
2. Вибраний тип **поєднується з пошуком за іменем**.
3. Перший таб **«Усі»** скидає фільтр типу.
4. Таби мають **Pokémon-стиль і кольори типів**.
5. Потрібні **світла і темна тема**, **hover**, **focus**, **анімація як у картках**.

Інші припущення:

- Назви типів беремо з наявного `TYPE_NAMES`; мова UI — українська.
- Внутрішнє значення табу — API type name, наприклад `fire`; показувана назва — `Вогняний`.
- Вибраний `fire` залишає покемонів, у яких `fire` є одним із типів.
- `Усі` має ім'я `all`, але значення стану буде `null`, не type name `all`.
- Порядок типів зберігаємо з PokeAPI; «Усі» перший.
- `Pokemon`, cards, modal і публічні props картки не змінюємо.
- Нових залежностей не додаємо.
- Commit не робимо без окремого запиту.

##### Step 0: NOTES.md

Перед будь-якими змінами коду додати в `NOTES.md`, після Feature 4, розділ:

```md
## Feature 5

### Prompt

<!-- Original Feature 5 prompt, verbatim, unchanged. -->

### Plan changes

None

### Plan

<!-- Approved plan, verbatim, with every heading level increased by 3. -->
```

Точніше:

- `## Feature 5`.
- `### Prompt`.
- `### Plan changes`.
- `### Plan`.
- `Prompt`: повний оригінальний промпт Feature 5 без змін. Не перекладати, не скорочувати, не виправляти опечатки.
- `Plan changes`: `None`, якщо користувач не просив змінити план. Якщо просив, перелічити українською, що саме змінити, без додавання власних пунктів.
- `Plan`: затверджений план без змін. Заголовки `#` → `####`, `##` → `#####`, `###` → `######`. Текст, порядок, списки й приклади не змінювати.

Якщо користувач попросить поправити план перед затвердженням, спочатку оновити plan draft. `Plan changes` заповнюється після затвердження остаточної версії. У `Plan` потім вставляється саме затверджена версія.

##### Step 1: Pokemon type catalog

Додати в `src/api/pokemon.ts`, або окремий `src/api/pokemonTypes.ts`, без зміни shape `Pokemon`:

```ts
export type PokemonTypeCatalog = {
  types: string[]
  pokemonTypes: Map<number, Set<string>>
}

export async function fetchPokemonTypeCatalog(
  signal?: AbortSignal,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<PokemonTypeCatalog>
```

Якщо створюємо окремий `pokemonTypes.ts`, використовувати наявний `fetchJson`, `getIdFromUrl`, `isRecord`, `asArray`, `REQUEST_TIMEOUT_MS`; не додавати другий HTTP timeout framework. Якщо `fetchJson`, `getIdFromUrl` або `asArray` не експортовані, зробити мінімальний export із `pokemon.ts`. Не змінювати поведінку наявних `fetchList`, `fetchPokemonList`, `fetchPokemonPage`, `fetchPokemonDetails`.

Константи:

```ts
const TYPE_LIST_URL = 'https://pokeapi.co/api/v2/type'
const TYPE_LIST_REQUEST_URL = `${TYPE_LIST_URL}?limit=100000`
```

Алгоритм:

1. `fetchJson(TYPE_LIST_REQUEST_URL, signal, timeoutMs)`.
2. Перевірити, що response — object, `results` — array. Malformed entries пропускати з `console.warn`, не валити весь каталог через один запис.
3. Для кожного type resource з коректними `name: string` і `url: string` запустити `fetchJson(url, signal, timeoutMs)`.
4. `Promise.all` для type details. Failure самого HTTP request або JSON parse йде в error state type filter; `signal.aborted` не логувати як помилку.
5. `typeDetail.pokemon`:
   - якщо не array, вважати порожнім;
   - `entry.pokemon.url` має бути string;
   - `id = getIdFromUrl(entry.pokemon.url)`;
   - `id === null` пропустити;
   - `pokemonName`, якщо заданий, має бути string, але для matching потрібен тільки `id`; malformed `pokemon.name` не блокує коректний `pokemon.url`;
   - додати `typeName` до `pokemonTypes.get(id)`, створивши `Set`;
   - `slot` ігнорувати.
6. `types` містить type name тільки якщо знайдено щонайменше один коректний Pokémon ID. Placeholder types з `pokemon: []`, `stellar`, `unknown`, `shadow`, `malformed` не потрапляють у type tabs.
7. `pokemonTypes` містить для кожного ID усі type names з усіх type details.
8. Duplicate type/Pokémon pairs дедуплікувати через `Set`.
9. Unknown type names не фільтрувати вручну. Екранне ім'я `translateTerm(TYPE_NAMES, type)`.
10. Requests не робимо per Pokémon. Нових requests не робимо при зміні query/typeFilter.

За потреби виділити pure parser:

```ts
export function buildPokemonTypeCatalog(...): PokemonTypeCatalog
```

Unit tests повинні перевірити не лише classes, а реальний parsing і filtering.

##### Step 2: `usePokemonTypes`

Новий `src/hooks/usePokemonTypes.ts`.

State:

```ts
type LoadState =
  | { status: 'loading'; data: null; error: null }
  | { status: 'error'; data: null; error: Error }
  | { status: 'success'; data: PokemonTypeCatalog; error: null }
```

Return `State & { retry: () => void }`.

Поведінка:

- завантажувати один раз при mount;
- `AbortController`;
- `retry` скидає idle/loading і запускає attempt +1;
- `signal.aborted` не переводити state у error;
- catch нормалізувати `Error`, `console.error('Failed to load Pokémon types:', error)`;
- retry після error працює;
- StrictMode double-run у dev не залишає false error.

Type catalog завантажується паралельно з first Pokémon page. Він не блокує показ карток у `All`; type tabs окремо показують loading/error.

##### Step 3: Type filtering in `App.tsx`

Додати:

```ts
const [typeFilter, setTypeFilter] = useState<string | null>(null)
```

`null` означає «Усі». `typeFilter` зберігає API type name, не переклад.

```ts
const searching = query.trim() !== ''
const usingFullList = searching || typeFilter !== null
const all = usePokemonList(usingFullList)
const typeCatalog = usePokemonTypes()
```

`changeQuery`:

- `setQuery(value)`;
- `setVisibleCount(PAGE_SIZE)`;
- typeFilter не скидати;
- query + typeFilter застосовуються разом.

```ts
function changeTypeFilter(type: string | null) {
  setTypeFilter(type)
  setVisibleCount(PAGE_SIZE)
}
```

Фільтрація в `all.status === 'success'`:

```ts
const nameMatches = filterPokemonByName(all.data, query)
const matches =
  typeFilter === null
    ? nameMatches
    : nameMatches.filter((pokemon) =>
        typeCatalog.status === 'success'
          ? (typeCatalog.data.pokemonTypes.get(pokemon.id)?.has(typeFilter) ?? false)
          : false,
      )
```

`typeFilter` можна вибрати лише коли `typeCatalog.status === 'success'`. Якщо type catalog усе одно відсутній/помилка, а typeFilter non-null, результат — no match, а type area показує retry. Не падати й не мовчки ігнорувати typeFilter.

Results:

- `!usingFullList`: наявний paginated `pages`, infinite scroll, loading, retry, empty. No type filter + no query поведінка не змінюється.
- `usingFullList && all.status === 'error'`: наявний retry. Для typeFilter-only можна змінити текст на `Не вдалося завантажити список для фільтрації.`. Оскільки користувач не задав текст, вибрати мінімальний варіант: залишити наявний `Не вдалося завантажити список для пошуку.`, якщо `searching`, інакше `Не вдалося завантажити список для фільтрації.`. Поведінка query-only error не змінюється.
- `usingFullList && all.status !== 'success'`: `Loader`.
- `matches.length === 0`:
  - `searching`: `Покемонів за даним іменем не знайдено.`;
  - `!searching && typeFilter !== null`: `Покемонів з вибраним типом не знайдено.`;
  - інше: `Покемонів не знайдено.`.
- `matches.slice(0, visibleCount)`.
- `matches.length > visibleCount` → `LoadMoreTrigger`.
- `LoadMoreTrigger key` має містити `visibleCount`; додати `query`, `typeFilter` і branch `filtered`, щоб при зміні фільтра observer remount-нувся. Reset `visibleCount` вже йде в `changeTypeFilter`.
- `renderGrid(matches.slice(...))`; `renderGrid` змінити не треба.

Fallback images:

```ts
const source = usingFullList
  ? all.status === 'success' ? all.data : NO_POKEMON
  : pages.items
```

Як і зараз, `getFallbackImageUrls(source)` будується з **нефільтрованого** source. Для typeFilter-only source = full list; query source = full list. Filtered `renderGrid` отримує matching list, але fallback map має знати попередні forms. Без цього fallback images можуть зламатися. No-type + no-query source = loaded pages.

##### Step 4: `PokemonTypeTabs`

Новий `src/components/PokemonTypeTabs.tsx`.

Props:

```ts
type Props = {
  types: readonly string[]
  selectedType: string | null
  onSelect: (type: string | null) => void
}
```

Render:

- `<nav aria-label="Фільтр за типом">`.
- `<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Типи покемонів">`.
- Native `<button type="button">`.
- First button `Усі`, `aria-pressed={selectedType === null}`, `onClick={() => onSelect(null)}`.
- Для кожного `type`, native button:
  - text `translateTerm(TYPE_NAMES, type)`;
  - `aria-pressed={selectedType === type}`;
  - `onClick={() => onSelect(type)}`;
  - React `key={type}`.
- Не потрібно робити неповний `role="tab"`; native buttons + `aria-pressed` дають filter buttons. Keyboard: Tab, Enter, Space. Visual style називається tabs.
- `className` обчислюється `tabClass(type | 'all', selected)`.

Стилі. Базовий `BASE_TAB`:

```txt
cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold shadow-sm
ring-1 transition duration-200
hover:shadow-md hover:ring-2
focus-visible:outline-none focus-visible:ring-2
motion-safe:hover:scale-105 motion-safe:focus-visible:scale-105
```

Inactive:

```txt
bg-white text-slate-800 ring-slate-200
hover:... focus-visible:...
dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700
dark:hover:... dark:focus-visible:...
```

Active type:

- reuse `TYPE_COLORS`, `OTHER_TYPE_COLOR` з `PokemonDetailsModal.tsx`; зробити їх exported. Не копіювати palette.
- `TYPE_COLORS[type] ?? OTHER_TYPE_COLOR`.
- `all` active `bg-red-500 text-white`.
- `all` inactive type accent `hover:ring-red-400 focus-visible:ring-slate-500 dark:hover:ring-red-500 dark:focus-visible:ring-slate-500`, або type-specific accent.
- `TYPE_TAB_ACCENTS`: explicit literal Tailwind classes для кожного з 18 type names + `all`, у `hover:`, `focus-visible:`, `dark:hover:`, `dark:focus-visible:`. Type accent застосовується і selected, і inactive.
- fallback accent `hover:ring-red-400 focus-visible:ring-slate-500 dark:hover:ring-red-500 dark:focus-visible:ring-slate-500`.
- Hover scale, hover shadow, hover ring, focus scale, focus ring, `transition duration-200`, все `motion-safe` для scale. Shadow/ring/color transitions можна лишити при reduced motion, анімація scale вимикається.
- Active `TYPE_COLORS` solid type color + readable `text-white` або `text-slate-900`, літерально у map.
- Inactive light/dark explicit.
- `hover:ring-2`, `focus-visible:ring-2`, `hover:shadow-md`.
- Focus ring не вимикати `outline` без replacement; ми замінюємо native outline на `focus-visible` ring.
- `motion-safe:focus-visible:scale-105`.
- `disabled` не використовувати.
- Responsive `flex-wrap`; на вузьких екранах таби переносяться, горизонтальний scroll не обов'язковий.

Insertion в `App.tsx`, тільки коли `pages.status === 'success' && pages.items.length > 0`, після `SearchInput`, перед `{results}`:

```tsx
{typeCatalog.status === 'loading' && <Loader />}
{typeCatalog.status === 'error' && (
  <RetryMessage text="Не вдалося завантажити типи покемонів." onRetry={typeCatalog.retry} />
)}
{typeCatalog.status === 'success' && (
  <PokemonTypeTabs
    types={typeCatalog.data.types}
    selectedType={typeFilter}
    onSelect={changeTypeFilter}
  />
)}
```

Spacing: `PokemonTypeTabs` root `mx-auto mb-8 max-w-6xl`; `SearchInput` вже `mb-8`. Можна прибрати дублювання `mb-8` з `SearchInput` лише у цій композиції? Не змінювати наявний SearchInput. Якщо потрібно, type tabs `mb-8`, між search і type tabs буде `mb-8`; accepted. No need.

Tabs повинні бути **перед cards**. `results` internally renders cards after tabs. `Loading` in type area не заважає. `SearchInput` може бути перед tabs. 

##### Step 5: Tests

###### `src/api/pokemonTypes` tests

1. Fetch type list with `limit=100000`.
2. `fire`, `water`, `stellar`, `unknown`, `shadow`, malformed type resource.
3. Fire Pokémon ID 4; Bulbasaur-like ID 1 in `grass` + `poison`; Charizard-like ID 6 in `fire` + `flying`.
4. Multi-type ID appears in multiple type sets.
5. Same type appears under both `slot: 1` and `slot: 2`; `Set` doesn't restrict matching by slot.
6. Empty `pokemon` type not in `types`.
7. Empty type not in `types`, but no fake type inserted.
8. Malformed `pokemon`, `pokemon.pokemon`, `pokemon.pokemon.url`, ID-less URL skipped.
9. Non-OK response throws; abort propagates; timeout uses existing `REQUEST_TIMEOUT_MS`.
10. Preserve API type order for non-empty types.
11. No `fetchPokemonDetails` calls per Pokémon.

###### `PokemonTypeTabs.test.tsx`

1. «Усі» + type labels; `fire` → `Вогняний`, `grass` → `Трав'яний`, `water`, `electric`, `poison`, etc.
2. `selectedType` controls `aria-pressed`.
3. Click type calls `onSelect('fire')`; click «Усі» calls `onSelect(null)`.
4. Native keyboard buttons tested in browser; component test keyboard `fireEvent.keyDown` not necessary for native keyboard.
5. Classes: `transition`, `duration-200`, `hover:shadow-md`, `hover:ring-2`, `focus-visible:ring-2`, `motion-safe:hover:scale-105`, `motion-safe:focus-visible:scale-105`, `dark:` light/dark classes, per-type accent.
6. Unknown type doesn't render empty label; `translateTerm` fallback only for a type passed by caller, but `fetchPokemonTypeCatalog` doesn't create placeholders.

###### `App.test.tsx`

Extend `stubApi`. Existing fake currently returns Pokémon list response for every URL. It must route:

- `${TYPE_LIST_URL}?limit=100000`;
- type detail URLs `${TYPE_LIST_URL}/{name}`;
- `API_URL`, `getPageUrl`, `getDetailsUrl`.

Provide test type data. For type tests create small list:

```ts
[
  { name: 'pikachu', id: 25 },
  { name: 'charizard', id: 6 },
  { name: 'bulbasaur', id: 1 },
  { name: '...', id... }
]
```

Type details:

- `electric.pokemon` contains Pikachu;
- `fire.pokemon` contains Charizard;
- `flying.pokemon` contains Charizard;
- `grass.pokemon` contains Bulbasaur;
- `poison.pokemon` contains Bulbasaur;
- `stellar`, `unknown`, `shadow`, placeholders empty.

To test outside first page, create `pikachu` after 20 entries and `electric` maps it; no query + electric triggers full list. 

Tests:

1. Type tabs render before `renderGrid`. Compare DOM order: type filter `nav` `compareDocumentPosition`, or check first `listitem` appears after tablist/nav. 
2. «Усі» first; type list exactly actual non-empty type names from independent test type data; no `stellar`/`unknown`/`shadow`.
3. «Усі» initial; no type filter preserves existing 20 + infinite scroll.
4. Click `Вогняний`; only Pokémon whose type set contains `fire`. If >20, first 20 matching, no non-matching.
5. Multi-type `Charizard` in `fire` and `flying`; `Bulbasaur` in `grass` + `poison`. 
6. Click «Усі» reset. 
7. Select type + query name; intersection. 
8. Select type + query no match; no match. 
9. Type filter uses full list, not only first loaded page. 
10. `visibleCount` reset when switching type. 
11. Query + type + no match uses correct message. 
12. Type catalog error + retry. 
13. Type catalog loading. 
14. Type tabs light/dark class in component; actual colors in browser. 
15. Existing request-sequence tests updated: filter `requestedUrls` for `getPageUrl`/`API_URL`; type requests no longer invalidate `toEqual`. 
16. Existing modal test fake must route type requests, otherwise logs. Its `fetchMock` can pass non-type URLs to `listMock`; type requests need return valid empty type list/details. Since app type catalog starts loading at mount. Options: create shared test type stub. 
17. Existing `App` tests stub `fetch` pending; type requests pending; cards loading tests fine. But `pages.status` pending; type area not rendered. 
18. Existing tests stub `fetch` rejects; type catalog error + pages error; query both `findByRole('alert')` could find multiple alerts. Need scope or match text. We must update tests. 
19. Existing `screen.getAllByRole('listitem')` unaffected.
20. Existing tests `queryByRole('status')` might see type `Loader`; on success type loading separate. Need wait type info perhaps. Update. 

##### Regression

When bug fix, add test that fails without change. Feature tests run against current code to confirm type test fails because no type tabs / no type map. Unit tests run on new API only; verify at least App type filter test fails on unmodified code. 

##### Step 6: README

Update README briefly:

- type tabs `Усі` + all Pokémon types;
- filter whole catalog, not only loaded cards;
- query + type combine;
- type data from PokeAPI `/api/v2/type` + per-type requests loaded once;
- selected type resets infinite scroll `visibleCount`, not reset query.

##### Verification

###### Automated

1. `npm run lint`
2. `npx tsc -b`
3. `npm test`
4. `npm run build`

All must pass. Do not weaken tests, disable lint, add type suppression, change test snapshot, or hardcode test-only types in production. If existing check fails on unmodified baseline, report it separately. If changed behavior invalidates existing test, update test and say so. 

###### Browser check

1. Start `npm run dev`.
2. Load `http://localhost:5173/` in a new browser tab.
3. Screenshots in light and dark; type tabs in `Усі`, `fire`, `water`, `grass`, `electric`, `poison`, `flying`, `fighting`, `dragon`, `dark`, `steel`, `fairy`, `ghost`, `rock`, `bug`, `ground`, `ice`, `normal`, `psychic`. More precisely, don't hardcode list; read rendered type tabs.
4. Verify DOM order type tabs before first card. Verify first type tab is «Усі». Verify selected `aria-pressed`.
5. Independently fetch PokeAPI type list + type details. Build expected set of type names with `pokemon.length > 0`. Compare rendered type buttons excluding «Усі». Verify no `stellar`, `unknown`, `shadow` when empty. Verify count and labels. Currently expected count is 18; verify names `fire`, `water`, `grass`, `electric`, `ice`, `fighting`, `poison`, `ground`, `flying`, `psychic`, `bug`, `rock`, `ghost`, `dragon`, `dark`, `steel`, `fairy`, `normal`. 
6. `fire`: verify rendered cards are only Fire Pokémon. Every rendered Pokémon ID must be in independently fetched `fire.pokemon`. Verify no non-fire card remains. Check rendered subset if `matches > visibleCount`. 
7. Scroll `LoadMoreTrigger` / repeat until `matches` exhausted; verify total rendered matching type and no extras; verify `matches.length`. If `matches` has 109 fire forms in current PokeAPI, rendered count can equal total after scrolling. 
8. `flying`: verify `Charizard`, which is Fire + Flying, appears. `fire`: verify `Charizard`. `grass` + `poison`: verify `Bulbasaur`. 
9. `water`, `grass`, `electric`, `poison`, `flying`, `dragon`, etc: repeat representative type tabs. Better test **every type** in browser or tests. Automated browser loop over all rendered type tabs; for each, verify every rendered Pokémon belongs to that type. Requirement says all type tabs. 
10. `Усі`: reset; verify non-type-filtered first 20 / previously loaded pages and no type restriction. 
11. Query + type:
    - clear query, select `electric`, query `pikachu`; verify Pikachu + electric Pikachu forms only; no fire Pokémon. 
    - select `fire`, query `pikachu`; verify no match if no Pikachu has Fire; then query `charizard`, verify Charizard. 
    - `query='pikachu'`, `type=electric`, query matching + type intersection. 
    - no match `zzzz` + `fire`; verify no match. 
12. Hover light + dark:
    - `hover` first inactive type tab; verify `boxShadow`, `transform: scale(1.05)`, ring/shadow changes; transition duration `0.2s`; compare base vs hover screenshot. 
    - keyboard `Tab` to type tab; verify `document.activeElement`; `:focus-visible`; verify ring + scale + shadow. Check selected + inactive. 
13. `Enter` + Space keyboard activation; selected type filters. 
14. `ThemeToggle` light/dark. Verify `<html class=dark>`, computed `background-color`, `color`, ring/shadow colors, `boxShadow`, active `background-color`; screenshot both. Reload saved theme only if needed; Feature 3 already tests. 
15. Console: read all console messages. List errors; distinguish `[vite] connecting...` / `[vite] connected.`. Check failed network responses, especially PokeAPI type requests. Report no errors or exact errors. 
16. Network:
    - initial type request `/api/v2/type?limit=100000` 200;
    - per-type requests for returned type URLs 200;
    - placeholder type requests are not created in optimized implementation only after type list. But this plan says `Promise.all` for type list results including `stellar`, `unknown`, `shadow` unless filtered before fetching. We can verify per-type requests returned 200; placeholder type details requested but produce no tab. We cannot verify no placeholder requests. Keep honest. 
- full Pokémon list `API_URL` only after typeFilter non-null or query; verify when type selected. 
17. What checked vs saw vs not checked report:
    - actual screenshots inspected, rendered type list, type filtering all types, query+type, multi-type, hover/focus keyboard, light/dark, console errors/network, unit + lint + build.
    - Not checked unless actually done: real API failure/retry, slow network, malformed API, reduced motion, screen reader, browsers other than current, mobile screenshot, exact claims if not run. 
18. Stop dev server.

**Current status in plan mode**: no app browser check performed; no NOTES or code changed. Only read-only PokeAPI type resource/detail checks were performed.

##### Decisions

1. Type list is derived dynamically, not hardcoded; currently 18 actual type tabs after placeholders are removed.
2. Full list type filtering uses PokeAPI type details; no per-Pokémon type requests.
3. Selected type stores API name; `Усі` = `null`.
4. Display type names reuse `TYPE_NAMES`.
5. Query + type intersection.
6. TypeFilter doesn't reset query.
7. TypeFilter resets `visibleCount`.
8. Multi-type Pokémon appears in every matching type.
9. Infinite scroll pagination applies to filtered matches; no extra per-page Pokémon API requests in type-only/full-list mode because `fetchPokemonList` has full list.
10. No match type-only message `Покемонів з вибраним типом не знайдено.`; query no match retains `Покемонів за даним іменем не знайдено.`.
11. Tabs are filter buttons `aria-pressed`, not incomplete `role="tab"`. 
12. Light/dark classes explicitly present; no new theme storage.
13. Reduced motion keeps non-scale transitions but removes scale via `motion-safe`.
14. No commit.

### Code review

**Перший запуск `/code-review` (`code-review-balanced`):** runtime-дефектів Feature 5 не знайдено; знайдено 3 зауваження.

1. `NOTES.md:700-704` — у `Prompt` було вставлено `<policy>` **Budgets** і `## Budgets`, яких немає в оригінальному Feature 5; очікувалося, що після промпта йде `### Plan changes`. Рішення: прибрати доданий policy-блок і залишити в `Prompt` лише оригінальний промпт Feature 5. `Prompt`, `Plan changes`, `Plan` не змінювалися цим запитом.
2. `NOTES.md:1086` — заголовок `Regression` мав рівень `####`, очікувався рівень `#####`, тобто `## Regression` зсунутий на три рівні. Рішення: змінити `#### Regression` на `##### Regression`.
3. `src/components/PokemonTypeTabs.tsx`, `src/components/PokemonDetailsModal.tsx`, `src/data/typeColors.ts` — palette з `TYPE_COLORS` / `OTHER_TYPE_COLOR` не експортується з `PokemonDetailsModal`, а лежить у спільному `src/data/typeColors.ts`; затверджений план передбачав reuse/export з `PokemonDetailsModal`. Palette не скопійована; runtime-стилі правильні. Рішення: не змінювати; спільний файл потрібен, щоб не дублювати palette і задовольнити lint `react(only-export-components)`. Це відмінність у розташуванні source, не runtime-дефект.

**Другий запуск `/code-review` (`code-review`):** no concrete runtime findings; знайдено 1 test-quality finding + accidental temp artifact.

1. `src/App.test.tsx:378-380`, `src/components/PokemonTypeTabs.tsx`, `src/data/ukrainianTerms.ts` — перевірки `not.toContain('stellar')`, `not.toContain('unknown')`, `not.toContain('shadow')` не ловлять зайві таби `Stellar`, `Unknown`, `Shadow`: `PokemonTypeTabs` показує `translateTerm(TYPE_NAMES, type)`, а fallback для невідомого type name формує `formatApiName`. Поточно такі таби не rendered, але test недостатньо сильний. Рішення: змінити check на точну рівність `['Усі', TYPE_NAMES.fire]`; test input уже містить порожні `stellar`, `unknown`, `shadow`.
2. `temp_notes_diff.txt` — accidental untracked file було створено під час read-only diff inspection review. Рішення: видалити тимчасовий файл. Feature 5 source не змінювався.

Review перевірив усі 13 Feature 5 files, filtering, query + type, ordering, placeholders, malformed data, retry/errors, `visibleCount`, infinite scroll, image fallbacks, modal, theme, hover/focus, `motion-safe`, NOTES structure, README.  
Повний `git diff --check` бачить trailing whitespace у verbatim `Feature 5 → Plan`; source + README checks проходять.  
Review не змінював файли; після його знахідок окремо повторено `npm run lint`, `npx tsc -b`, `npm test`, `npm run build`, усі passed.  
Review сам не перезапускав shell; ці checks виконано окремо.  
Screenshots не можна image-inspect; browser checks частково базуються на computed CSS + accessibility tree.  
Subagent `code-review-fast` не запущено через depth limit; `code-review-balanced` / `code-review-strong` не запускалися.

### After review

None

### Browser check

- Відкрив `http://localhost:5173/` на помилково запущеному сервері — побачив `404`, якщо Vite отримав лишній root-аргумент; зупинив власний процес.
- Відкрив `http://localhost:5173/` перед перезапуском — побачив `ERR_CONNECTION_REFUSED`.
- Перезапустив Vite коректно через `npx vite --host 127.0.0.1 --port 5174` — `npx vite` прийняв `--host`, `--port`.
- Відкрив `http://localhost:5174/` у новій вкладці — побачив `Каталог покемонів`, пошук, «Усі», 18 type tabs, theme toggle, перші 20 карток.
- Перевірив DOM order — type tabs знаходяться перед `listitem`; перший type tab — «Усі», `pressed=true`; перший type tab після «Усі» — «Нормальний».
- Отримав `snapshot` accessibility tree — побачив type buttons, rendered cards, `aria-pressed`, search field, theme button.
- Незалежно запитав `GET /api/v2/type?limit=100000`, `GET /api/v2/pokemon?limit=100000`, per-type type details — type list `200`, full Pokémon list `200`, per-type details `200`.
- Порівняв rendered type list із type resources, у яких `pokemon.length > 0` — знайдено 21 type resource, 18 непорожніх; rendered `18 + Усі`.
- Порівняв rendered Ukrainian type names із `TYPE_NAMES` + API type name — відповідність для всіх 18 типів.
- Перевірив, що `stellar`, `unknown`, `shadow` не rendered; незалежно побачив `pokemon: []`; не rendered `stellar`, `unknown`, `shadow`.
- Клікнув type tab **«Нормальний»** (`normal`) — rendered `20`, `totalMatching=160`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Бойовий»** (`fighting`) — rendered `20`, `totalMatching=109`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Літаючий»** (`flying`) — rendered `20`, `totalMatching=154`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Отруйний»** (`poison`) — rendered `20`, `totalMatching=106`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Земляний»** (`ground`) — rendered `20`, `totalMatching=96`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Кам'яний»** (`rock`) — rendered `20`, `totalMatching=104`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Комаха»** (`bug`) — rendered `20`, `totalMatching=106`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Привид»** (`ghost`) — rendered `20`, `totalMatching=96`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Сталевий»** (`steel`) — rendered `20`, `totalMatching=99`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Вогняний»** (`fire`) — rendered `20`, `totalMatching=109`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Водяний»** (`water`) — rendered `20`, `totalMatching=192`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Трав'яний»** (`grass`) — rendered `20`, `totalMatching=156`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Електричний»** (`electric`) — rendered `20`, `totalMatching=114`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Психічний»** (`psychic`) — rendered `20`, `totalMatching=142`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Крижаний»** (`ice`) — rendered `20`, `totalMatching=69`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Дракон»** (`dragon`) — rendered `20`, `totalMatching=117`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Темний»** (`dark`) — rendered `20`, `totalMatching=99`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Фея»** (`fairy`) — rendered `20`, `totalMatching=88`, `noNonMatchingRendered=true`, `onlyMatchingRendered=true`, `unmappedRenderedNames=0`.
- Клікнув type tab **«Вогняний»** (`fire`), потім trigger infinite scroll / `window.scrollTo` до кінця — rendered `20` спочатку, після прокрутки `109`, `renderedCount=109`, `expectedTotalFromPokeAPI=109`, `triggerRemaining=false`, no non-matching rendered cards.
- Клікнув type tab **«Вогняний»** (`fire`), потім **«Літаючий»** (`flying`) — `Charizard`, який є Fire + Flying, rendered у `fire`, `flying`.
- Клікнув type tab **«Трав'яний»** (`grass`), потім **«Отруйний»** (`poison`) — `Bulbasaur`, який є Grass + Poison, rendered у `grass`, `poison`.
- Клікнув type tab **«Електричний»** (`electric`) — `Pikachu` rendered.
- Клікнув type tab **«Електричний»** (`electric`), ввів `PIKA` — rendered `Pikachu`, `Pikachu-rock-star`, `Pikachu-belle`, `Pikachu-pop-star`, `Pikachu-phd`, `Pikachu-libre`, `Pikachu-cosplay`, `Pikachu-original-cap`, `Pikachu-hoenn-cap`, `Pikachu-sinnoh-cap`, `Pikachu-unova-cap`, `Pikachu-kalos-cap`, `Pikachu-alola-cap`, `Pikachu-partner-cap`, `Pikachu-starter`, `Pikachu-world-cap`, `Pikachu-gmax`; non-electric Pokémon не rendered.
- Клікнув type tab **«Вогняний»** (`fire`) із query `PIKA`, яке лишилося в полі — rendered no match `Покемонів за даним іменем не знайдено.`.
- Замінив query `PIKA` на `charizard` на type tab **«Вогняний»** (`fire`) — rendered `Charizard`, `Charizard-mega-x`, `Charizard-mega-y`, `Charizard-gmax`.
- Замінив query `charizard` на `zzzz` на type tab **«Вогняний»** (`fire`) — rendered `Покемонів за даним іменем не знайдено.`, rendered cards `[]`.
- Клікнув **«Усі»** — typeFilter reset; rendered `20` без type restriction.
- Очистив query через browser input event — query reset; окремо перевірено query reset + type reset.
- Hover light inactive **«Вогняний»**: baseline `boxShadow`, `transform`, `scale`, `transitionDuration`, background/color, `focusVisible=false`, `pressed=false`; hover `scale=1.05`, `hovered=true`, orange ring + shadow, `boxShadow`, `transitionDuration=0.2s`, background/color unchanged.
- Keyboard `Tab`, `document.activeElement` light inactive **«Вогняний»**: `document.activeElement='Вогняний'`, `focusVisible=true`, `hovered=false`, `scale=1.05`, `boxShadow`, orange ring + shadow + shadow-sm, `transitionDuration=0.2s`, `pressed=false`.
- Click **«Увімкнути темну тему»**: `<html class=dark>`, `colorScheme=dark`, `localStorage.theme=dark`.
- Hover dark inactive **«Вогняний»**: baseline `boxShadow`, `scale`, `transitionDuration`, background/color; hover `scale=1.05`, `hovered=true`, `boxShadow`, dark orange ring + shadow, `transitionDuration=0.2s`, `pressed=false`.
- Keyboard `Tab`, `document.activeElement` dark inactive **«Вогняний»**: `document.activeElement='Вогняний'`, `focusVisible=true`, `hovered=false`, `scale=1.05`, `boxShadow`, dark orange `oklab(0.75 0.102507 0.151596)`, `transitionDuration=0.2s`, `pressed=false`.
- Verified `motion-safe:hover:scale-105`, `motion-safe:focus-visible:scale-105`, `focus-visible:ring-2`, per-type `hover` / `focus-visible`, `dark:` classes in generated CSS; `reducedMotion=false` in current browser, no browser check with `prefers-reduced-motion=reduce`.
- Screenshot light base + light hover + light focus + dark base + dark hover + dark focus + earlier light/dark screenshots created; **screenshot content cannot be image-inspected**, error `Cannot read "screenshot.jpeg" (this model does not support image input).`
- Read console `level=error` — no console errors; read all console messages — only `Download the React DevTools...`; no Vite errors; no `[vite] connecting...` / `[vite] connected.` errors; Vite info was printed.
- Network `ERR_ABORTED` one `/api/v2/type?limit=100000` request canceled in React StrictMode; matching `/api/v2/type?limit=100000` returns `200`; no `4xx` / `5xx` in checked app requests.
- Stop dev server on `http://localhost:5174/`; process tree killed; port `5174` freed.
- Start `npm run dev`; `npx vite` server had been killed; final `npm run dev` opens `http://localhost:5173/`.
- Open `http://localhost:5173/`; verified type nav loads; close tab; kill process tree; port `5173` freed.
- Не перевірено keyboard activation `Enter`, `Space`.
- Не перевірено selected type computed `background-color`, `color`, `boxShadow`; inactive type hover/focus checked, selected type `aria-pressed` checked, selected color checked in unit test.
- Не перевірено `prefers-reduced-motion=reduce`; `motion-safe` classes checked in generated CSS.
- Не перевірено screenshot pixels; screenshots created but cannot be image-inspected.
- Не перевірено reload after changing type; reload persistence for theme was not checked in Feature 5.
- Не перевірено real API failure/retry, slow network, malformed live API; error/retry and malformed-data checks are in tests.
- Не перевірено screen reader, contrast measurement, other browsers, mobile rendering.

## Feature 6

### Prompt

Додай зверху сторінки хедер куди перенеси перемикач теми, заголовок Каталог покемонів та пошук, також додай svg логотип в тому ж стилі, це все скомпануй і згрупуй.
Готово, коли зверху хедер в якому перемикач теми, заголовок, пошук, логотип кольори зсінюються в залежності від теми.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 6» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

1. Хедер має бути з власним фоном, а не прозорим.
2. Фон — полоса на всю ширину вікна (біла в світлій темі, `slate-800` у темній), усередині контент обмежений `max-w-6xl`.
3. Під хедером — нижня межа або тінь для відділення від контенту.

### Plan

##### Plan: Feature 6 — хедер (логотип, заголовок, пошук, перемикач теми)

###### Context

Зараз у `src/App.tsx:120-133` є `<header>` з трьох колонок: порожня колонка, `h1` по центру, `ThemeToggle` праворуч. `SearchInput` рендериться нижче — лише коли список успішно завантажився (`App.tsx:142`). Логотипа немає. `main` має `px-4 py-8` і фон теми.

Відповіді користувача:
- Розкладка: ліворуч логотип + заголовок, пошук по центру, тема праворуч; нижче `md` — два рядки.
- Пошук у хедері завжди видимий (завантаження, помилка, успіх).
- Логотип: SVG покебол + текст «Каталог покемонів» (текст лишається `h1`).
- Хедер скролиться разом зі сторінкою (не sticky).
- **Хедер має власний фон: полоса на всю ширину вікна (біла в світлій, `slate-800` у темній), з нижньою межею або тінню; усередині контент обмежений `max-w-6xl`.**

###### Step 0: NOTES.md

Перед змінами коду додати після Feature 5 розділ `## Feature 6` з підрозділами `### Prompt` (промпт без змін), `### Plan changes` (`None`, або перелік змін українською, якщо просите), `### Plan` (цей затверджений план, заголовки на 3 рівні нижчі: `#`→`####`, `##`→`#####`, `###`→`######`).

###### Step 1: Компонент `src/components/Header.tsx`

- Props: `headingRef`, `query`, `onQueryChange` (стан `query` лишається в `App`).
- **Корінь: `<header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">` (або `shadow-sm` замість/разом з межею — виберу візуально). Усередині `<div className="mx-auto max-w-6xl px-4 py-4">`.**
- **`<Header>` виноситься з `<main>` на рівень кореня як сусід `<main>` (фрагмент у `App`), щоб полоса йшла від краю до краю. `main` лишається з `px-4 py-8` і своїм фоном теми.**
- Розкладка: `md+` — три колонки (ліва група, пошук по центру, кнопка праворуч); нижче `md` — рядок 1 (логотип+заголовок, кнопка теми праворуч), рядок 2 (пошук на всю ширину).
- `h1` зберігає `ref`, `tabIndex={-1}` і текст — фокус після «Прокрутити вгору» працює як раніше.
- `ThemeToggle` без змін (у нього вже свій фон під тему).

###### Step 2: SVG-логотип (покебол)

- Inline SVG, `aria-hidden="true"`, ~32-40 px.
- Кольори класами Tailwind (підхід із `ScrollToTopButton.tsx`): світла тема — класичний покебол (червоне, біле, чорний пояс); темна — приглушені (`red-700`, `slate-400`, `slate-950`), щоб контрастував з `slate-800`.

###### Step 3: Зміни в `App.tsx` і `SearchInput.tsx`

- `App.tsx`: старий `<header>` замінюється на `<Header>` поза `<main>`; `SearchInput` прибирається з блоку успішного завантаження (`App.tsx:142`).
- `SearchInput.tsx`: з кореневого `<div>` прибрати `mx-auto mb-8 max-w-md` (відступи дає хедер), лишити `w-full`. Label, input, стилі — без змін.
- Логіка пошуку, фільтрів, infinite scroll — без змін.

###### Step 4: Тести

- `src/App.test.tsx`: оновити тести, що очікують появи пошуку лише після успіху (поведінку змінено за запитом); додати перевірку, що хедер містить `h1`, поле пошуку і кнопку теми.
- Новий `src/components/Header.test.tsx`: логотип-SVG, заголовок, пошук, перемикач рендеряться; `onChange` викликається; є `dark:` класи.
- Наявні тести `ThemeToggle`, `ScrollToTopButton` — без змін (перевірю проходження).

###### Verification

1. `npm run lint`, `npx tsc -b`, `npm test`, `npm run build` — усе має пройти.
2. `npm run dev`, Chrome:
   - скриншот світлої теми: хедер-полоса з логотипом, заголовком, пошуком, кнопкою;
   - клік теми → скриншот темної, `getComputedStyle` фону хедера, кольорів логотипа, заголовка, поля, кнопки — змінились;
   - пошук з хедера: `zzzz` → повідомлення, очищення → 20 карток;
   - ширина 1280 / 375 / 320 px: розкладка, полоса на всю ширину, без горизонтальної прокрутки;
   - фокус після «Прокрутити вгору» на `h1`;
   - консоль: перелічити помилки (очікую лише повідомлення Vite).
3. Не перевірю в браузері (лише тести): системна тема за замовчуванням, реальна помилка мережі.

###### Decisions

- Хедер — повноширинна полоса з фоном теми; контент усередині `max-w-6xl`, як решта сторінки.
- `h1` лишається текстом логотипа (не прихований) — зберігає фокус і семантику.
- Розмір `h1` можу зменшити на вузьких екранах (`text-2xl sm:text-3xl`) — перевірю візуально.
- README: один абзац про хедер.
- Без коміту — комітите після рев'ю.

### Зміни після затвердження плану

1. **Колір хедера** — запит після плану: «зміни колір хедера білий не ок», вибір «Червоний у стилі Pokémon». Фон `bg-white` / `dark:bg-slate-800` замінено на `bg-red-600` / `dark:bg-red-800`, межа — `border-red-700` / `dark:border-red-900`. Текст `h1` і логотип стали білими (червона половина покебола зливалась б із фоном; отвір кнопки в логотипі — колір фону хедера), підпис «Пошук за іменем» — теж білий. `README.md` і кольорові очікування в `Header.test.tsx` оновлено під цей колір.
2. Триколонкова розкладка вмикається від `lg` (1024px), а не від `md`, як у плані: на 768px логотип із заголовком не вміщаються в третину ширини. Нижче `lg` — два рядки, як у плані.
3. На малих екранах відступ між логотипом і заголовком `gap-2` (із `gap-3` на 375px заголовок ламався на два рядки через 0.4px).
4. Пошук усередині рядка обмежений `max-w-md` і центрований по ширині рядка.

### Code review

- `/code-review` перевірив staged-диф у робочій копії на `main` (PR на GitHub немає, `gh` не встановлено): 10 файлів, +450/−89.
- Знахідок-проблем немає: твердження тестів звірені з реалізацією, наявність CSS-змінних Tailwind підтверджена у зібраному CSS, типи `RefObject` сумісні з React 19.3.1.
- Не запустилося: `npx tsc -b` і `npm test` (заблоковано правами shell сабагента) — був лише статичний аналіз; ці перевірки я до рев'ю запускав сам, чисто.
- Відхилено як хибні спрацювання (рішень не потрібно): два `banner`-ландмарки (модалка робить інші елементи `inert`), порядок фокуса нижче `lg` (задум плану), пошук без ефекту до стану `success` (залежить від мережі), правило `*` для скролбара у Firefox (внутрішніх скрол-контейнерів немає).
- Спостереження: `NOTES.md` записує план хедера білим, а код і `README.md` — червоні. **Ваше рішення: виправити** → додано підрозділ «Зміни після затвердження плану».

### After review

1. Двічі просив зробити всі змінені й незакомічені файли доступними для рев'ю → зроблено `git add -A` без коміту, у `git diff --cached` усі 10 файлів.
2. Процитував зауваження рев'ю про розбіжність `NOTES.md` (білий хедер у плані) і коду (червоний) з проханням «виправити» → записано колір хедера і відхилення від плану в підрозділі «Зміни після затвердження плану».

### Browser check

- Світла тема на 1296px: виміряв елементи хедера — логотип+`h1` ліворуч (x64), пошук поцентру (640.5), кнопка праворуч (x1160), фон білий, 20 карток, горизонтальної прокрутки немає; скриншот світлої теми.
- iframe-обгортка на 1280/980/375/320px: після правок розкладки побачив 3 колонки на 1280 і два рядки нижче `lg` (заголовок+кнопка, далі пошук по центру), хедер всюди на всю ширину, `noHScroll` всюди, на 320 заголовок у два рядки.
- Клік «Увімкнути темну тему»: `<html class="dark">`, `localStorage.theme=dark`, фон хедера став темнішим (спочатку `slate-800`, після зміни кольору `red-800`), текст і логотип світлі, кнопка з сонцем; скриншот темної теми.
- Ввів `zzzz` у пошук хедера: з'явилось «Покемонів за даним іменем не знайдено.», 0 карток; очистив поле → 20 карток.
- Прокрутив сторінку вниз і клікнув «Прокрутити вгору»: `scrollY` 448 → 0, кнопка зникла, `document.activeElement` = `h1`.
- Кілька скриншотів після перезавантаження віддавали застарілий темний кадр при світлому DOM: контроль — пофарбував фон у мадженту, скриншот оновився; фінальний скриншот збігся з DOM.
- Ховер покебола до фікса: виявив, що `transform-origin` у SVG-групи — (0,0), кружок стискався біля центра і зникає («фліп» замість обльоту).
- Ховер покебола після фікса: `transform-box: fill-box`, `transform-origin: 15px 15px`; вибірки позиції кружка — 50% (центр) → 84% (стиснувся біля правого краю) → `opacity 0` за лімбом → 7% ліворуч → 32% повертається; силует кулі `transform: none`.
- Прокрутка під час ховера: `data-spin="counterclockwise"` при прокрутці вгору (`animation-direction: reverse`) і `"clockwise"` вниз (`normal`), після зупинки ~150-400 мс анімації вимкнені і hover-орбіта повертається.
- Полоса прокрутки: псевдоелементи — ширина 12px, thumb `red-600` (`oklch(0.577 0.245 27.325)`), `border-radius: 9999px`, трек `slate-100`; у темній темі thumb `red-700`, трек `slate-900`; скриншоти з червоною полосою в обох темах.
- Після кожної серії перевірок: консоль без помилок (лише info React DevTools), мережа без 4xx/5xx; повертав світлу тему (видаляв `localStorage.theme`), перезавантажував сторінку і зупиняв dev-сервер.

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

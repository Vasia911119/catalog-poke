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

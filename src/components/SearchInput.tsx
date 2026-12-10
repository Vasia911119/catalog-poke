type Props = {
  value: string
  onChange: (value: string) => void
}

export function SearchInput({ value, onChange }: Props) {
  return (
    <div className="mx-auto mb-8 max-w-md">
      <label htmlFor="pokemon-search" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
        Пошук за іменем
      </label>
      <input
        id="pokemon-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Наприклад, Пікачу або pikachu"
        autoComplete="off"
        className="w-full rounded-xl bg-white px-4 py-2 text-slate-900 shadow-sm ring-1 ring-slate-200 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-slate-400 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700 dark:placeholder:text-slate-500 dark:focus:ring-slate-500"
      />
    </div>
  )
}

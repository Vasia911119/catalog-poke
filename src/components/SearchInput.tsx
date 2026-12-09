type Props = {
  value: string
  onChange: (value: string) => void
}

export function SearchInput({ value, onChange }: Props) {
  return (
    <div className="mx-auto mb-8 max-w-md">
      <label htmlFor="pokemon-search" className="mb-2 block text-sm font-medium text-slate-700">
        Пошук за іменем
      </label>
      <input
        id="pokemon-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Наприклад, Пікачу або pikachu"
        autoComplete="off"
        className="w-full rounded-xl bg-white px-4 py-2 text-slate-900 shadow-sm ring-1 ring-slate-200 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-slate-400"
      />
    </div>
  )
}

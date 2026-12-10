export function Loader() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-slate-600 dark:text-slate-400">
      <span
        aria-hidden="true"
        className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-red-500 dark:border-slate-700 dark:border-t-red-500"
      />
      <span>Завантаження…</span>
    </div>
  )
}

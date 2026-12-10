type Props = {
  text: string
  onRetry: () => void
}

/** An error message with a retry button, for requests made after the first page has loaded. */
export function RetryMessage({ text, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="mx-auto mt-6 flex max-w-md flex-col items-center gap-3 rounded-lg bg-red-50 p-4 text-center text-red-700 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900"
    >
      <p>{text}</p>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-lg bg-white px-4 py-1.5 font-medium text-red-700 ring-1 ring-red-300 hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none dark:bg-slate-800 dark:text-red-300 dark:ring-red-800 dark:hover:bg-red-950"
      >
        Спробувати ще
      </button>
    </div>
  )
}

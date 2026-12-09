export function ErrorMessage() {
  return (
    <p
      role="alert"
      className="mx-auto max-w-md rounded-lg bg-red-50 p-4 text-center text-red-700 ring-1 ring-red-200"
    >
      Не вдалося завантажити покемонів. Спробуйте пізніше.
    </p>
  )
}

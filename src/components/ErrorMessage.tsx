import { RetryMessage } from './RetryMessage'

/** The error shown when the first page of the catalog fails to load. */
export function ErrorMessage({ onRetry }: { onRetry: () => void }) {
  return <RetryMessage text="Не вдалося завантажити покемонів." onRetry={onRetry} />
}

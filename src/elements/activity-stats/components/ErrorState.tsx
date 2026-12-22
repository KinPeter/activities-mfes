export interface ErrorStateProps {
  /** Headline of the error state, e.g. "Missing MFE context". */
  message: string;
}

/**
 * Error state for the whole MFE: the message in the PKCDS error color.
 * What exactly went wrong is logged to the console by `useInitState`.
 */
export function ErrorState({ message }: ErrorStateProps) {
  return <p style={{ color: 'var(--color-error)' }}>{message}</p>;
}

import { useEffect, useState } from 'react';
import { ActivityStatsContext } from './context';

export interface ActivityStatsProps {
  /** Static config the host app passes in (set as a `context` property). */
  context?: ActivityStatsContext;
  /**
   * Changing this value triggers a refetch inside the element — any string
   * works, the host just has to change it on every trigger.
   */
  refetchKey?: string;
}

export function ActivityStats({ context, refetchKey }: ActivityStatsProps) {
  const [fetchCount, setFetchCount] = useState(0);

  // Refetch on mount, when the host provides `context`, and whenever
  // `refetch-key` changes.
  useEffect(() => {
    if (!context) return;
    // TODO: fetch stats from `${context.apiBaseUrl}`, using the auth token
    // from localStorage under `context.authStorageKey`.
    queueMicrotask(() => setFetchCount((count) => count + 1));
    // `refetchKey` is a pure trigger — the effect must re-run when it
    // changes even though the value itself is never read.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [context, refetchKey]);

  return (
    <section>
      <h2>Activity stats</h2>
      {context ? (
        <ActivityStatsContext.Provider value={context}>
          <p>
            API base URL: <code>{context.apiBaseUrl}</code> — fetched{' '}
            {fetchCount} time{fetchCount === 1 ? '' : 's'}.
          </p>
        </ActivityStatsContext.Provider>
      ) : (
        <p>
          Waiting for the <code>context</code> input from the host app.
        </p>
      )}
    </section>
  );
}

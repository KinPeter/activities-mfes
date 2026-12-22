import { ErrorState } from './components/ErrorState';
import { StatsSummary } from './components/StatsSummary';
import { ActivityStatsContext } from './context';
import { useActivityData } from './hooks/useActivityData';
import { useInitState } from './hooks/useInitState';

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
  const init = useInitState(context);
  const { state, fetchMore } = useActivityData(context, refetchKey);

  return (
    // App root level: everything renders inside a PKCDS card that fills
    // the element's box, so inner components don't have to care about it.
    <section className="pkc-card" style={{ width: '100%' }}>
      {init.status === 'waiting' && (
        <p>
          Waiting for the <code>context</code> input from the host app.
        </p>
      )}
      {init.status === 'missing-context' && (
        <ErrorState message="Missing MFE context" />
      )}
      {init.status === 'not-authenticated' && (
        <ErrorState message="Host app is not authenticated" />
      )}
      {init.status === 'ready' && (
        <ActivityStatsContext.Provider value={init.context}>
          {state.status === 'loading' && <p>Loading…</p>}
          {state.status === 'error' && <ErrorState message={state.message} />}
          {state.status === 'ready' && (
            <>
              <StatsSummary stats={state.stats} />
              <p>
                {state.activities.length} walk/ride activities and{' '}
                {state.steps.length} step records fetched for {state.from} –{' '}
                {state.to}.
              </p>
              <button className="pkc-btn" type="button" onClick={fetchMore}>
                Fetch 90 more days
              </button>
            </>
          )}
        </ActivityStatsContext.Provider>
      )}
    </section>
  );
}

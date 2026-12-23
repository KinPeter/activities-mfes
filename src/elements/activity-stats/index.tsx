import { ActivityCalendar } from './components/ActivityCalendar';
import { CalendarLoader } from './components/CalendarLoader';
import { ErrorState } from './components/ErrorState';
import { ActivityStatsContext } from './context';
import { useActivityData } from './hooks/useActivityData';
import { useCalendar } from './hooks/useCalendar';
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
  const { state /* fetchMore */ } = useActivityData(context, refetchKey);
  const columns = useCalendar(state);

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
          {state.status === 'error' && <ErrorState message={state.message} />}
          {/* Loading and ready share one shape — a graph-height block plus
              the button — so the card never jumps between the two. */}
          {state.status !== 'error' && (
            <>
              {state.status === 'loading' ? (
                <CalendarLoader />
              ) : (
                <ActivityCalendar columns={columns} />
              )}
              {/* Temporarily hidden feature
              <button className="pkc-btn" type="button" onClick={fetchMore}>
                Fetch 90 more days
              </button> */}
            </>
          )}
        </ActivityStatsContext.Provider>
      )}
    </section>
  );
}

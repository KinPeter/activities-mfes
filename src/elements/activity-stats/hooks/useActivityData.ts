import { useEffect, useState } from 'react';
import type { ActivityStatsContext } from '../context';
import type { ActivityDataState } from '../types';
import { fetchActivities, fetchActivityStats, fetchSteps } from '../utils/api';

/** Number of days in one fetch window. */
const WINDOW_DAYS = 90;

/** Local-time YYYY-MM-DD string, the format the API expects. */
function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * The fetch window: the last WINDOW_DAYS days (inclusive), extended
 * further back by `chunksBack` additional 90-day chunks — each
 * "fetch more" grows the window into the past.
 */
function computeWindow(chunksBack: number): { from: string; to: string } {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - WINDOW_DAYS * (chunksBack + 1) + 1);
  return { from: toDateString(from), to: toDateString(to) };
}

/**
 * Fetches all three data sources of the MFE in parallel: the stats, the
 * walking/cycling activities and the step records for the current window.
 *
 * Re-runs when the host provides a new `context`, when the window moves
 * (`fetchMore`), and whenever `refetchKey` changes — that value is a pure
 * trigger, it is never read.
 */
export function useActivityData(
  context: ActivityStatsContext | undefined,
  refetchKey: string | undefined,
): { state: ActivityDataState; fetchMore: () => void } {
  // How many extra 90-day chunks back the window has been extended.
  const [chunksBack, setChunksBack] = useState(0);
  const { from, to } = computeWindow(chunksBack);
  const [state, setState] = useState<ActivityDataState>({
    status: 'loading',
  });

  useEffect(() => {
    if (!context) return;
    let cancelled = false;
    // Note: no setState back to 'loading' here — refetches keep showing
    // the previous data until the new one arrives. Only the very first
    // render starts in the loading state.
    Promise.all([
      fetchActivityStats(context),
      fetchActivities(context, from, to),
      fetchSteps(context, from, to),
    ])
      .then(([stats, activities, steps]) => {
        if (!cancelled) {
          setState({ status: 'ready', stats, activities, steps, from, to });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : String(error),
          });
        }
      });
    return () => {
      cancelled = true;
    };
    // `refetchKey` is a pure trigger — the effect must re-run when it
    // changes even though the value itself is never read.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [context, from, to, refetchKey]);

  const fetchMore = () => {
    setChunksBack((count) => count + 1);
  };

  return { state, fetchMore };
}

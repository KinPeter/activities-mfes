import type { ActivityDataState } from '../types';
import type { CalendarColumn } from '../utils/calendar';
import { buildCalendarColumns, buildDayActivities } from '../utils/calendar';

/**
 * The calendar model: one record per day plus the Monday-first column
 * layout, derived from the fetched data during render — pure derivation,
 * no state and no effects. Empty columns until the data is ready.
 */
export function useCalendar(state: ActivityDataState): CalendarColumn[] {
  if (state.status !== 'ready') return [];
  const days = buildDayActivities(
    state.stats,
    state.activities,
    state.steps,
    state.from,
    state.to,
  );
  return buildCalendarColumns(days);
}

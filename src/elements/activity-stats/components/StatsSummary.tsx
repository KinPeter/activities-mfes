import type { ActivitiesStats } from '../types';

const ROWS = [
  { label: 'Walk', key: 'walk' },
  { label: 'Cycling', key: 'cycling' },
  { label: 'Steps', key: 'steps' },
] as const;

/** Presentational summary of the stats: this week vs last week + goal. */
export function StatsSummary({ stats }: { stats: ActivitiesStats }) {
  return (
    <ul>
      {ROWS.map(({ label, key }) => (
        <li key={key}>
          {label}: {stats[key].thisWeek} this week vs {stats[key].lastWeek} last
          week (weekly goal: {stats[`${key}WeeklyGoal`]})
        </li>
      ))}
    </ul>
  );
}

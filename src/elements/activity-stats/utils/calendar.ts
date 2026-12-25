import type {
  ActivitiesStats,
  Activity,
  ActivityLevel,
  DayActivity,
  StepsItem,
} from '../types';
import { addDays, toDateString } from './date';

/**
 * Level thresholds as fulfilment multiples: the day score counts how many
 * of the day's daily goals (weekly goal / 7) it delivered, and the first
 * threshold the score falls under wins. Tweak here — the whole graph
 * re-levels with it.
 */
const ACTIVITY_LEVELS: { level: ActivityLevel; max: number }[] = [
  { level: 'lazy', max: 0.5 },
  { level: 'little', max: 1 },
  { level: 'fairly', max: 2 },
  { level: 'active', max: 4 },
  { level: 'very', max: Infinity },
];

/**
 * Single-activity shortcuts: one obviously huge value makes the day
 * "very active" on its own, without consulting the fulfilment sum.
 * Raw units (km / steps) — tweak here like the levels above.
 */
const MONSTER_DAY = { walkKm: 10, rideKm: 20, steps: 15000 };

function isMonsterDay(walkKm: number, rideKm: number, steps: number): boolean {
  return (
    walkKm > MONSTER_DAY.walkKm ||
    rideKm > MONSTER_DAY.rideKm ||
    steps > MONSTER_DAY.steps
  );
}

function levelFor(score: number): ActivityLevel {
  for (const { level, max } of ACTIVITY_LEVELS) {
    if (score < max) return level;
  }
  return 'very';
}

/**
 * Maps the fetched data onto one record per day of the window: summed
 * walk/ride distances (km), step counts, the fulfilment score and its
 * level. Days without data still get a record (zeros), so the calendar
 * never has holes.
 */
export function buildDayActivities(
  stats: ActivitiesStats,
  activities: Activity[],
  steps: StepsItem[],
  from: string,
  to: string,
): DayActivity[] {
  const walkKmByDate = new Map<string, number>();
  const rideKmByDate = new Map<string, number>();
  for (const activity of activities) {
    const date = activity.startDate.slice(0, 10);
    const target = activity.type === 'walk' ? walkKmByDate : rideKmByDate;
    target.set(date, (target.get(date) ?? 0) + activity.distance / 1000);
  }
  const stepsByDate = new Map(steps.map((step) => [step.date, step.steps]));
  // Daily goals: the weekly goal divided by seven.
  const walkTarget = stats.walkWeeklyGoal / 7;
  const rideTarget = stats.cyclingWeeklyGoal / 7;
  const stepsTarget = stats.stepsWeeklyGoal / 7;

  const days: DayActivity[] = [];
  for (
    let date = new Date(`${from}T00:00:00`);
    toDateString(date) <= to;
    date = addDays(date, 1)
  ) {
    const dateKey = toDateString(date);
    const walkKm = walkKmByDate.get(dateKey) ?? 0;
    const rideKm = rideKmByDate.get(dateKey) ?? 0;
    const daySteps = stepsByDate.get(dateKey) ?? 0;
    const score =
      walkKm / walkTarget + rideKm / rideTarget + daySteps / stepsTarget;
    days.push({
      date: dateKey,
      walkKm,
      rideKm,
      steps: daySteps,
      score,
      // The monster shortcut speaks first; the fulfilment sum only when
      // no single activity was obviously huge.
      level: isMonsterDay(walkKm, rideKm, daySteps) ? 'very' : levelFor(score),
    });
  }
  return days;
}

const MONTH_LABEL = new Intl.DateTimeFormat('en', { month: 'short' });

/** One week column of the calendar grid. */
export interface CalendarColumn {
  /** Month name above this column, when it first holds that month. */
  label?: string;
  /** Monday-first day cells, top to bottom; null = before the window. */
  cells: (DayActivity | null)[];
}

/**
 * Lays the contiguous day records out GitHub-style: one column per week,
 * Monday at the top of it. Leading null cells align the first column to
 * real weekdays, and a column carries a month label when it is the first
 * column holding that month.
 */
export function buildCalendarColumns(days: DayActivity[]): CalendarColumn[] {
  if (days.length === 0) return [];
  // Monday-first weekday index: Mon=0 … Sun=6.
  const leading = (new Date(`${days[0].date}T00:00:00`).getDay() + 6) % 7;
  const cells: (DayActivity | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...days,
  ];

  const columns: CalendarColumn[] = [];
  const seenMonths = new Set<string>();
  for (let start = 0; start < cells.length; start += 7) {
    const columnCells = cells.slice(start, start + 7);
    const firstDay = columnCells.find((cell) => cell !== null);
    let label: string | undefined;
    if (firstDay) {
      const month = firstDay.date.slice(0, 7);
      if (!seenMonths.has(month)) {
        label = MONTH_LABEL.format(new Date(`${firstDay.date}T00:00:00`));
        seenMonths.add(month);
      }
    }
    columns.push({ label, cells: columnCells });
  }
  return columns;
}

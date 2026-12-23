/** Activity kinds the API knows about (OpenAPI `ActivityType` enum). */
export type ActivityType = 'walk' | 'ride' | 'boating';

/** One activity returned by `POST /activities/query`. */
export interface Activity {
  type: ActivityType;
  sourceId: string;
  name: string;
  startDate: string;
  movingTime: number;
  elapsedTime: number;
  distance: number;
  totalElevationGain: number;
  averageSpeed: number;
  maxSpeed: number;
  averageHeartrate: number | null;
  maxHeartrate: number | null;
  averageCadence: number | null;
  maxCadence: number | null;
  id: string;
}

/** Per-activity totals for this/last week and month (OpenAPI `ActivityStats`). */
export interface ActivityTotals {
  thisWeek: number;
  lastWeek: number;
  thisMonth: number;
  lastMonth: number;
}

/** A cycling chore (OpenAPI `CyclingChore`). */
export interface CyclingChore {
  id: string;
  name: string;
  kmInterval: number;
  lastKm: number;
}

/** Response of `GET /activities/stats`. */
export interface ActivitiesStats {
  id: string;
  chores: CyclingChore[];
  walkWeeklyGoal: number;
  walkMonthlyGoal: number;
  cyclingWeeklyGoal: number;
  cyclingMonthlyGoal: number;
  stepsWeeklyGoal: number;
  stepsMonthlyGoal: number;
  walk: ActivityTotals;
  cycling: ActivityTotals;
  steps: ActivityTotals;
  currentBikeKms: number;
}

/** One day of step data returned by `GET /activities/steps`. */
export interface StepsItem {
  steps: number;
  date: string;
}

/** How active a day was — the calendar's five brightness levels. */
export type ActivityLevel = 'lazy' | 'little' | 'fairly' | 'active' | 'very';

/** One day of the calendar: what was done, and how brightly it glows. */
export interface DayActivity {
  /** YYYY-MM-DD. */
  date: string;
  /** Summed walking distance that day, in km. */
  walkKm: number;
  /** Summed cycling distance that day, in km. */
  rideKm: number;
  /** Steps walked that day. */
  steps: number;
  /** Fulfilment sum: how many of the day's daily goals it delivered. */
  score: number;
  level: ActivityLevel;
}

/** Data state of the `useActivityData` hook. */
export type ActivityDataState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      stats: ActivitiesStats;
      activities: Activity[];
      steps: StepsItem[];
      /** Start of the fetched window (YYYY-MM-DD), inclusive. */
      from: string;
      /** End of the fetched window (YYYY-MM-DD), inclusive. */
      to: string;
    };

import type { ActivityStatsContext } from '../context';
import type { ActivitiesStats, Activity, StepsItem } from '../types';

/**
 * Builds the auth headers, reading the token fresh from localStorage on
 * every call — the host app can refresh it at any time, so it is never
 * cached in the MFE context.
 */
function authHeaders(storageKey: string): Record<string, string> {
  let token: unknown;
  try {
    const raw = localStorage.getItem(storageKey);
    token =
      raw !== null ? (JSON.parse(raw) as { token?: unknown }).token : undefined;
  } catch {
    token = undefined;
  }
  if (typeof token !== 'string' || token === '') {
    throw new Error(`No auth token in localStorage under "${storageKey}"`);
  }
  return { Authorization: `Bearer ${token}` };
}

async function getJson<T>(url: string, storageKey: string): Promise<T> {
  const response = await fetch(url, { headers: authHeaders(storageKey) });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText} for ${url}`);
  }
  return (await response.json()) as T;
}

/** Aggregated stats (walk, cycling, steps) with goals and chores. */
export function fetchActivityStats(
  context: ActivityStatsContext,
): Promise<ActivitiesStats> {
  return getJson(
    `${context.apiBaseUrl}/activities/stats`,
    context.authStorageKey,
  );
}

/** Walking and cycling activities within the date range. */
export function fetchActivities(
  context: ActivityStatsContext,
  from: string,
  to: string,
): Promise<Activity[]> {
  return fetch(`${context.apiBaseUrl}/activities/query`, {
    method: 'POST',
    headers: {
      ...authHeaders(context.authStorageKey),
      'Content-Type': 'application/json',
    },
    // The MFE only cares about walking and cycling ('ride' is cycling).
    body: JSON.stringify({
      types: ['walk', 'ride'],
      fromDate: from,
      toDate: to,
    }),
  }).then(async (response) => {
    if (!response.ok) {
      throw new Error(
        `${response.status} ${response.statusText} for ${context.apiBaseUrl}/activities/query`,
      );
    }
    const body = (await response.json()) as { entities: Activity[] };
    return body.entities;
  });
}

/** Step counts per day within the date range (zero-filled by the API). */
export function fetchSteps(
  context: ActivityStatsContext,
  from: string,
  to: string,
): Promise<StepsItem[]> {
  const query = new URLSearchParams({ from, to }).toString();
  return getJson<{ entities: StepsItem[] }>(
    `${context.apiBaseUrl}/activities/steps?${query}`,
    context.authStorageKey,
  ).then((body) => body.entities);
}

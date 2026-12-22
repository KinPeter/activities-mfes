import { useEffect } from 'react';
import type { ActivityStatsContext } from '../context';

/**
 * Initialization phase of the MFE, derived from the `context` input:
 *
 * - `waiting` — the host has not passed the `context` input yet.
 * - `missing-context` — the input arrived but a field is missing or empty.
 * - `not-authenticated` — localStorage holds no `{ token }` under the key.
 * - `ready` — everything was found; `context` carries the validated config
 *   for the component tree.
 */
type InitState =
  | { status: 'waiting' }
  | { status: 'missing-context'; missing: Array<keyof ActivityStatsContext> }
  | { status: 'not-authenticated'; detail: string }
  | { status: 'ready'; context: ActivityStatsContext };

/**
 * Validates the `context` input and gates the element:
 *
 * 1. Both fields must be present, otherwise "Missing MFE context".
 * 2. localStorage must hold an object with a `token` key under
 *    `authStorageKey`, otherwise "Host app is not authenticated".
 *
 * The token itself is verified here but never saved into the MFE context:
 * the host app can refresh it at any time, so every API call reads it fresh
 * from storage instead.
 */
export function useInitState(
  context: ActivityStatsContext | undefined,
): InitState {
  // Derived during render, not in an effect: the phase is a pure function
  // of the input plus the current localStorage contents.
  const init = computeInitState(context);

  // The error details are logged through an effect (a side effect), keyed
  // on the message string so they are logged once per transition into an
  // error state — not on every render.
  const errorDetails =
    init.status === 'missing-context'
      ? `Missing MFE context: ${init.missing.join(', ')}`
      : init.status === 'not-authenticated'
        ? `Host app is not authenticated: ${init.detail}`
        : null;
  useEffect(() => {
    if (errorDetails !== null) {
      console.error(errorDetails);
    }
  }, [errorDetails]);

  return init;
}

function computeInitState(
  context: ActivityStatsContext | undefined,
): InitState {
  if (!context) {
    return { status: 'waiting' };
  }

  const missing = (['apiBaseUrl', 'authStorageKey'] as const).filter(
    (field) => !context[field],
  );
  if (missing.length > 0) {
    return { status: 'missing-context', missing };
  }

  const raw = localStorage.getItem(context.authStorageKey);
  if (raw === null) {
    return {
      status: 'not-authenticated',
      detail: `localStorage has no entry under "${context.authStorageKey}"`,
    };
  }

  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return {
      status: 'not-authenticated',
      detail: `stored value is not valid JSON: ${raw}`,
    };
  }

  const token =
    typeof stored === 'object' && stored !== null
      ? (stored as { token?: unknown }).token
      : undefined;
  if (typeof token !== 'string' || token === '') {
    return {
      status: 'not-authenticated',
      detail: `stored value under "${context.authStorageKey}" has no token: ${raw}`,
    };
  }

  return { status: 'ready', context };
}

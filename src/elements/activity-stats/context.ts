import { createContext } from 'react';

/**
 * Static config the host app passes to the element via its `context`
 * input. Shared with the component tree through the React context below.
 */
export interface ActivityStatsContext {
  apiBaseUrl: string;
  authStorageKey: string;
}

export const ActivityStatsContext = createContext<ActivityStatsContext | null>(
  null,
);

import { useEffect, useRef } from 'react';

/**
 * Pins a horizontally scrollable element to its right edge, so the most
 * recent days are visible as soon as the content fills (initial load) and
 * stay visible when fetch-more prepends older weeks. Re-runs whenever
 * `dep` changes — e.g. the column count — and never on plain re-renders,
 * so a manual scroll is left alone.
 */
export function useScrollToEnd<T extends HTMLElement>(dep: number) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
    // `dep` is a pure trigger — the effect must re-run when it changes
    // even though the value itself is never read.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [dep]);
  return ref;
}

import type { CSSProperties } from 'react';
import { useScrollToEnd } from '../hooks/useScrollToEnd';
import type { ActivityLevel, DayActivity } from '../types';
import type { CalendarColumn } from '../utils/calendar';

/**
 * Heat tint per level: opacity steps of the PKCDS primary color — the
 * brighter the tint, the more active the day.
 */
const HEAT_MIX: Record<ActivityLevel, string> = {
  lazy: '12%',
  little: '32%',
  fairly: '54%',
  active: '78%',
  very: '100%',
};

const CELL_SIZE = 12;
const CELL_GAP = 3;
const LABEL_HEIGHT = 14;
/** Space reserved under the grid, so the horizontal scrollbar covers this
 *  band instead of the bottom row of days whenever it appears. */
const SCROLLBAR_RESERVE = 14;

const CELL_BOX: CSSProperties = {
  width: CELL_SIZE,
  height: CELL_SIZE,
  borderRadius: 3,
};

function cellStyle(day: DayActivity): CSSProperties {
  return {
    ...CELL_BOX,
    background: `color-mix(in srgb, var(--color-primary) ${HEAT_MIX[day.level]}, transparent)`,
  };
}

function tooltip(day: DayActivity): string {
  return `${day.date} — ${day.walkKm.toFixed(1)} km walk, ${day.rideKm.toFixed(
    1,
  )} km ride, ${day.steps} steps (${day.level})`;
}

/**
 * GitHub-style contribution graph of the activity window: one column per
 * week, Monday at the top, cell brightness = activity level. Hovering a
 * cell reveals the day's real numbers.
 */
export function ActivityCalendar({ columns }: { columns: CalendarColumn[] }) {
  // Right edge (most recent days) pinned on load and after fetch-more.
  const scrollRef = useScrollToEnd<HTMLDivElement>(columns.length);
  return (
    // Uniform gaps between day cells in both directions — the only gaps.
    // The graph scrolls sideways instead of spilling out of the card when
    // fetch-more widens it, and keeps a reserved band under the grid for
    // the scrollbar.
    <div
      ref={scrollRef}
      style={{
        display: 'flex',
        gap: CELL_GAP,
        alignItems: 'flex-start',
        overflowX: 'auto',
        maxWidth: '100%',
        paddingBottom: SCROLLBAR_RESERVE,
      }}
    >
      {columns.map((column, columnIndex) => (
        <div
          key={columnIndex}
          style={{ display: 'flex', flexDirection: 'column', gap: CELL_GAP }}
        >
          {/* Fixed to the cell width so a month name can never stretch its
              column (and widen the gap at every month border); the text
              overflows visibly into the empty label bands beside it. */}
          <span
            style={{
              width: CELL_SIZE,
              height: LABEL_HEIGHT,
              fontSize: 10,
              lineHeight: `${LABEL_HEIGHT}px`,
              whiteSpace: 'nowrap',
              overflow: 'visible',
            }}
          >
            {column.label}
          </span>
          {column.cells.map((cell, cellIndex) =>
            cell ? (
              <span
                key={cellIndex}
                style={cellStyle(cell)}
                title={tooltip(cell)}
              />
            ) : (
              <span key={cellIndex} style={CELL_BOX} />
            ),
          )}
        </div>
      ))}
    </div>
  );
}

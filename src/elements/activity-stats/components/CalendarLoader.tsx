import { GRAPH_HEIGHT } from '../constants';

const DOTS = [0, 1, 2, 3];

/**
 * Loading state: the PKCDS medium loader, centered in a block that
 * reserves exactly the graph's height — so the card is the same size
 * whether it is loading, loading-done, or ready.
 */
export function CalendarLoader() {
  return (
    <div
      style={{
        minHeight: GRAPH_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span className="pkc-loader pkc-loader-md">
        {DOTS.map((dot) => (
          <span className="pkc-loader-dot" key={dot} />
        ))}
      </span>
    </div>
  );
}

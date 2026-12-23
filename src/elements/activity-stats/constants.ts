/** Calendar cell dimensions and the graph block height they add up to.
 *  Shared by the graph component and the loading placeholder, which has
 *  to reserve exactly this space so the card never changes size between
 *  states. */
export const CELL_SIZE = 12;
export const CELL_GAP = 3;
export const LABEL_HEIGHT = 14;
/** Space reserved under the grid, so the horizontal scrollbar covers this
 *  band instead of the bottom row of days whenever it appears. */
export const SCROLLBAR_RESERVE = 14;

/** Height of the rendered graph block: the label row, the gap below it,
 *  7 day cells, the gaps between them, and the scrollbar reserve — exactly
 *  what the calendar's flex column renders. */
export const GRAPH_HEIGHT =
  LABEL_HEIGHT + CELL_GAP + 7 * CELL_SIZE + 6 * CELL_GAP + SCROLLBAR_RESERVE;

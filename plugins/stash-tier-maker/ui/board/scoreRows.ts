import { score, type Move, type Rows, type Tier } from '../model';
import { listScore, rankedCount, tierOffset } from './moves';

export type Ranking = { tiers: Tier[]; rows: Rows };
export const stripHeight = 36;

export function tierFocus(board: Ranking, tier: Tier) {
  const index = board.tiers.findIndex((t) => t.id === tier.id);
  return {
    tier,
    ids: board.rows[tier.id],
    offset: tierOffset(board.tiers, board.rows, index),
    total: rankedCount(board.tiers, board.rows),
    above: board.tiers[index - 1],
    below: board.tiers[index + 1],
  };
}

export type TierFocus = ReturnType<typeof tierFocus>;

// These labels exist only in the grid. Scores and moves always use the real tier.
export function scoreRows({ tier, ids, offset, total }: TierFocus, visible: Set<string>, full = false) {
  const tiers: Tier[] = [],
    rows: Rows = {},
    positions: Record<string, number[]> = {};
  let count = 0;
  ids.forEach((id, index) => {
    // Full tier adds reference tiles without expanding the list's membership.
    if (visible.has(id)) count++;
    else if (!full) return;
    const value = listScore(offset + index, total);
    const key = 'score-' + value;
    if (!rows[key]) {
      tiers.push({ id: key, name: score(value), color: tier.color, value });
      rows[key] = [];
      positions[key] = [];
    }
    rows[key].push(id);
    positions[key].push(index);
  });
  return { tiers, rows, positions, count };
}

export type Placement = {
  move: Move;
  from: number;
  to: number;
  value: number;
  slot?: number;
};

// Removing the source shifts every gap beyond it one place left. At either
// extreme, bring the marker one card inward if the gap would miss this score.
export function scoreDrop(focus: TierFocus, positions: number[], from: number, gap: number): Placement {
  const { tier, ids, offset, total } = focus;
  const last = positions.length - 1;
  const firstGap = from < positions[0] ? 1 : 0;
  const lastGap = from > positions[last] ? last : positions.length;
  const slot = Math.max(firstGap, Math.min(gap, lastGap));
  // Filtered or missing records can separate visible neighbors. Keep a drop
  // beside the source a no-op, and snap to the actual first item at the edge.
  const after = slot > last || positions[slot - 1] === from || (firstGap === 1 && slot === 1);
  const anchor = positions[after ? slot - 1 : slot];
  const beforeRemoval = anchor + Number(after);
  const to = beforeRemoval - Number(from < beforeRemoval);
  return {
    move: { item: ids[from], tier: tier.id, anchor: ids[anchor], after },
    from,
    to,
    slot,
    value: listScore(offset + to, total),
  };
}

// Crossing into a neighbor keeps the list's size, so only the order changes.
export function adjacentDrop(board: Ranking, focus: TierFocus, from: number, up: boolean): Placement {
  const destination = up ? focus.above : focus.below;
  const row = board.rows[destination.id];
  const to = up ? row.length : 0;
  return {
    move: { item: focus.ids[from], tier: destination.id, ...(!up && row.length && { anchor: row[0] }) },
    from,
    to,
    value: listScore(focus.offset + (up ? 0 : focus.ids.length - 1), focus.total),
  };
}

// Evaluate only mounted cards, even when a long move crosses thousands of items.
export function changedScore(focus: TierFocus, placement: Placement, index: number, current: number) {
  const { from, to, move } = placement;
  if (index === from) return;
  const leaving = move.tier !== focus.tier.id;
  const up = move.tier === focus.above?.id;
  const shifted = index - Number(index > from);
  const next = shifted + Number(leaving ? up : shifted >= to);
  const value = listScore(focus.offset + next, focus.total);
  if (value !== current) return value;
}

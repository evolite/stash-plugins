import { type Move, type Rows, type Tier } from '../model';

// Where the item at `index` of `count` ranked items falls, as a Stash rating100.
export function listScore(index: number, count: number) {
  return Math.max(1, Math.round(((count - index - 0.5) * 100) / count));
}

export const rankedCount = (tiers: Tier[], rows: Rows) =>
  tiers.reduce((sum, tier) => sum + rows[tier.id].length, 0);

// How many items the list ranks above this tier.
export const tierOffset = (tiers: Tier[], rows: Rows, index: number) =>
  rankedCount(tiers.slice(0, index), rows);

export function moveRows(source: Rows, m: Move) {
  const rows = { ...source };
  for (const tier in rows) {
    const index = rows[tier].indexOf(m.item);
    if (index < 0) continue;
    rows[tier] = rows[tier].slice();
    rows[tier].splice(index, 1);
    break;
  }
  if (m.tier) {
    const ids = rows[m.tier] === source[m.tier] ? rows[m.tier].slice() : rows[m.tier];
    const i = m.anchor ? ids.indexOf(m.anchor) : -1;
    ids.splice(i < 0 ? ids.length : i + Number(!!m.after), 0, m.item);
    rows[m.tier] = ids;
  }
  return rows;
}

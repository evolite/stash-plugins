import { rpc } from '../api';
import type { Kind, Tier } from '../model';

export type Subject = { kind: Kind; item: string };
// One list holding the item. All has no name.
export type ListRank = {
  id: string;
  tier: string;
  rank: number;
  population: number;
  name?: string;
  folder?: string;
};
export type Placement = {
  rev: number;
  tiers: Tier[];
  lists: ListRank[];
  choices: { id: string; name: string }[];
};

export const readRank = (subject: Subject, signal: AbortSignal): Promise<Placement> =>
  rpc({ op: 'rankContext', ...subject }, signal);

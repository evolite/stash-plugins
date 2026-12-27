import assert from 'node:assert/strict';
import { test } from 'node:test';
import { app } from './harness.mjs';

test('an item page offers only the tier lists whose filters match it', async () => {
  const choices = [
    { id: 'general', name: 'General', filters: {} },
    { id: 'in', name: 'Matches', filters: { q: 'yes' } },
    { id: 'out', name: 'Other', filters: { q: 'no' } },
  ];
  const wheres = [];
  const fetch = async (_, { body }) => {
    const { variables } = JSON.parse(body);
    if (variables.args)
      return { ok: true, json: async () => ({ data: { runPluginOperation: { lists: [], choices } } }) };
    wheres.push(variables.where);
    const scenes = variables.f.q === 'yes' ? [{ id: '7' }] : [];
    return { ok: true, json: async () => ({ data: { findScenes: { count: scenes.length, scenes } } }) };
  };
  const { readRank } = app(fetch, {}, { AbortController });
  const placement = await readRank({ kind: 'scenes', item: '7' }, new AbortController().signal);
  assert.deepEqual(
    [...placement.choices].map((x) => x.id),
    ['general', 'in'],
  );
  assert.equal(wheres.length, 2);
  assert.equal(wheres[0].AND.id.value, 7);
});

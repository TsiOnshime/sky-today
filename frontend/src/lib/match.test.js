import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchServices } from './match.js';

const rules = JSON.parse(readFileSync(new URL('../data/rules.json', import.meta.url)));
const regions = JSON.parse(readFileSync(new URL('../data/regions.json', import.meta.url)));

const e = (id, type, region, services = []) =>
  ({ id, name: `SYNTHETIC ${id}`, type, region, services, phone: '0900000000' });
const directory = [
  e('aa-health', 'health', 'addis_ababa', ['one_stop_centre']),
  e('aa-legal', 'legal', 'addis_ababa', ['legal_aid']),
  e('aa-psy', 'psychosocial', 'addis_ababa', ['counselling']),
  e('aa-shelter', 'protection', 'addis_ababa', ['shelter']),
  e('aa-child', 'protection', 'addis_ababa', ['child_protection']),
  e('or-health', 'health', 'oromia', ['one_stop_centre']),
  e('or-legal', 'legal', 'oromia'),
];
const ctx = { directory, rules, regions };
const ids = (r) => r.services.map((s) => s.id);

test('same input gives same output, whatever the directory order', () => {
  const t = { needs: ['medical', 'legal'], happened: ['sexual'], region: 'addis_ababa', age: '18plus' };
  const a = matchServices(t, ctx);
  assert.deepEqual(a, matchServices(t, ctx));
  assert.deepEqual(ids(a), ids(matchServices(t, { ...ctx, directory: [...directory].reverse() })));
});

test('never returns an empty result', () => {
  const needSets = [[], ['medical'], ['legal'], ['safe_place'], ['talk'], ['not_sure'], ['medical', 'legal', 'safe_place', 'talk', 'not_sure']];
  const happenedSets = [[], ['physical'], ['trafficking'], ['online'], ['harmful_practices', 'sexual']];
  const regionIds = [null, ...regions.regions.map((r) => r.id), 'not_a_region'];
  for (const needs of needSets)
    for (const happened of happenedSets)
      for (const region of regionIds)
        for (const age of [null, 'under18', '18plus']) {
          const r = matchServices({ needs, happened, region, age }, ctx);
          assert.ok(r.services.length >= 2 && r.services.length <= 3);
          assert.ok(r.hotlines.some((h) => h.number === '7711'));
        }
});

test('hotlines shown even if directory is empty', () => {
  const r = matchServices({ needs: ['medical'], region: 'oromia' }, { directory: [], rules, regions });
  assert.equal(r.services.length, 0);
  assert.ok(r.hotlines.length >= 2);
});

test('under 18 puts child protection first', () => {
  const base = { needs: ['medical'], happened: [], region: 'addis_ababa' };
  const adult = matchServices({ ...base, age: '18plus' }, ctx);
  const minor = matchServices({ ...base, age: 'under18' }, ctx);
  assert.equal(minor.services[0].id, 'aa-child');
  assert.notDeepEqual(ids(adult), ids(minor));
});

test('trafficking adds 8797; online flags the safety card', () => {
  const t = matchServices({ happened: ['trafficking'], region: 'addis_ababa' }, ctx);
  assert.ok(t.hotlines.some((h) => h.number === '8797'));
  assert.equal(matchServices({ happened: ['online'], region: 'addis_ababa' }, ctx).flags.onlineSafetyCard, true);
});

test('no service in region uses nearest and says so', () => {
  const near = matchServices({ needs: ['medical'], region: 'harari' }, ctx); // harari -> dire_dawa -> oromia
  assert.equal(near.regionFallback, true);
  assert.equal(near.regionUsed, 'oromia');
  assert.ok(near.notes.includes('triage.note.regionFallback'));
});
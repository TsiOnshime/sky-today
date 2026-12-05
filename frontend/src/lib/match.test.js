// Run from frontend/src:  node --test lib/match.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchServices } from './match.js';

const rules = JSON.parse(readFileSync(new URL('../data/rules.json', import.meta.url)));

// SYNTHETIC test directory (does not depend on data/directory.json)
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
  e('line-991', 'hotline', 'national'),
  e('line-7711', 'hotline', 'national'),
];
const ids = (r) => r.services.map((s) => s.id);

test('same input gives same output, whatever the directory order', () => {
  const t = { needs: ['medical', 'legal'], happened: ['sexual'], region: 'addis_ababa', age: '18plus' };
  const a = matchServices(t, directory, rules);
  assert.deepEqual(a, matchServices(t, directory, rules));
  assert.deepEqual(ids(a), ids(matchServices(t, [...directory].reverse(), rules)));
});

test('never returns an empty result, for every combination', () => {
  const needSets = [[], ['medical'], ['legal'], ['safe_place'], ['talk'], ['not_sure'], ['medical', 'legal', 'safe_place', 'talk', 'not_sure']];
  const happenedSets = [[], ['physical'], ['trafficking'], ['online'], ['harmful_practices', 'sexual']];
  const regionIds = [null, ...Object.keys(rules.nearestRegion), 'not_a_region'];
  for (const needs of needSets)
    for (const happened of happenedSets)
      for (const region of regionIds)
        for (const age of [null, 'under18', '18plus']) {
          const r = matchServices({ needs, happened, region, age }, directory, rules);
          assert.ok(r.services.length >= 2 && r.services.length <= 3);
          assert.ok(r.hotlineIds.includes('line-7711') && r.hotlineIds.includes('line-991'));
          assert.ok(r.services.every((s) => s.type !== 'hotline'));
        }
});

test('under 18 puts child protection first and changes the order', () => {
  const base = { needs: ['medical'], happened: [], region: 'addis_ababa' };
  const adult = matchServices({ ...base, age: '18plus' }, directory, rules);
  const minor = matchServices({ ...base, age: 'under18' }, directory, rules);
  assert.equal(minor.services[0].id, 'aa-child');
  assert.notDeepEqual(ids(adult), ids(minor));
  assert.ok(minor.notes.includes('triage.note.under18'));
});

test('trafficking adds line-8797; online abuse flags the safety card', () => {
  const t = matchServices({ happened: ['trafficking'], region: 'addis_ababa' }, directory, rules);
  assert.ok(t.hotlineIds.includes('line-8797'));
  const plain = matchServices({ happened: ['physical'], region: 'addis_ababa' }, directory, rules);
  assert.ok(!plain.hotlineIds.includes('line-8797'));
  assert.equal(matchServices({ happened: ['online'], region: 'addis_ababa' }, directory, rules).flags.onlineSafetyCard, true);
  assert.equal(plain.flags.onlineSafetyCard, false);
});

test('no service in region: nearest region, outOfRegion true, with a note', () => {
  const r = matchServices({ needs: ['medical'], region: 'harari' }, directory, rules); // harari -> dire_dawa -> oromia
  assert.equal(r.outOfRegion, true);
  assert.ok(ids(r).every((id) => id.startsWith('or-')));
  assert.ok(r.notes.includes('triage.note.regionFallback'));
  assert.equal(matchServices({ needs: ['legal'], region: 'Addis Ababa' }, directory, rules).outOfRegion, false);
});

test('hotline ids still returned if the directory is empty', () => {
  const r = matchServices({ needs: ['medical'], region: 'oromia' }, [], rules);
  assert.equal(r.services.length, 0);
  assert.deepEqual(r.hotlineIds, ['line-991', 'line-7711']);
});

test('does not mutate its inputs', () => {
  const frozen = directory.map((x) => Object.freeze({ ...x }));
  assert.doesNotThrow(() =>
    matchServices(Object.freeze({ needs: Object.freeze(['talk']), region: 'oromia' }), Object.freeze(frozen), rules));
});
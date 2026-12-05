import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mapQuery } from './map.js';

test('searches the place in Ethiopia', () => assert.equal(mapQuery('SYNTHETIC address near Adama, Oromia'), 'Adama, Oromia, Ethiopia'));
test('every demo service has a place to show', () => {
  const rows = JSON.parse(readFileSync(new URL('../data/directory.json', import.meta.url)));
  for (const r of rows.filter((x) => x.type !== 'hotline')) assert.match(r.address, /^SYNTHETIC address near .+/);
});

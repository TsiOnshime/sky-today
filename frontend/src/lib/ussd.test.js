import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIMIT, press, render, start } from './ussd.js';

const load = (p) => JSON.parse(readFileSync(new URL(`../data/${p}.json`, import.meta.url), 'utf8'));
const tables = Object.fromEntries(['am', 'om', 'ti', 'en'].map((l) => [l, load(`locales/${l}`)]));
const tr = (l, k) => tables[l][k] ?? tables.am[k] ?? tables.en[k] ?? k;
const real = { directory: load('directory'), rules: load('rules'), regions: load('regions') };
const manyRegions = { ...real, regions: Array.from({ length: 12 }, (_, i) => `Sample Zone ${i + 1}`) };
const INPUTS = ['0', '1', '2', '3', '4', '5', '8', '9', '', '99', 'x', '*000#'];

function walk(data) {
  const seen = new Map();
  const queue = [start()];
  while (queue.length) {
    const s = queue.pop();
    const key = JSON.stringify(s);
    if (seen.has(key)) continue;
    seen.set(key, s);
    for (const i of INPUTS) queue.push(press(s, i, data));
  }
  return [...seen.values()];
}

for (const [name, data] of [['demo regions', real], ['paged regions', manyRegions]]) {
  test(`every screen fits and has text: ${name}`, () => {
    const states = walk(data);
    assert.deepEqual([...new Set(states.map((s) => s.language))].sort(), ['am', 'om', 'ti']);
    for (const s of states) {
      const text = render(s, data, tr);
      assert.ok(text.length <= LIMIT, `${text.length} chars (${s.language} ${s.step}):\n${text}`);
      assert.ok(!text.includes('ussd.'), `missing string:\n${text}`);
    }
  });

  test(`every state can reach a result or emergency numbers: ${name}`, () => {
    const done = (s) => ['result', 'emergency', 'end'].includes(s.step);
    for (const s of walk(data)) assert.ok(done(s) || done(press(s, '9', data)));
  });
}

test('invalid input keeps the place', () => {
  const s = press(press(start(), '1', real), 'x', real);
  assert.equal(s.step, 'safe');
  assert.equal(s.invalid, true);
});

test('not safe shows both numbers', () => {
  const s = press(press(start(), '1', real), '2', real);
  assert.match(render(s, real, tr), /991[\s\S]*7711/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { visibleCards } from './rights.js';

const load = (p) => JSON.parse(readFileSync(new URL(`../data/${p}.json`, import.meta.url), 'utf8'));
const cards = load('rights');

test('online card only on the online path', () => {
  assert.ok(!visibleCards(cards, []).some((c) => c.id === 'online'));
  assert.ok(visibleCards(cards, ['online']).some((c) => c.id === 'online'));
});

test('5 to 8 cards, each with a source and text', () => {
  assert.ok(visibleCards(cards, []).length >= 5 && cards.length <= 8);
  for (const lang of ['en', 'am']) {
    const table = load(`locales/${lang}`);
    for (const c of cards) {
      assert.ok(c.source);
      assert.ok(table[`rights.${c.id}.title`] && table[`rights.${c.id}.body`], `${lang} ${c.id}`);
    }
  }
});

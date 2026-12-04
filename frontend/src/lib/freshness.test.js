import test from 'node:test';
import assert from 'node:assert/strict';
import { isOpen, isStale } from './freshness.js';

const now = new Date(2026, 11, 4, 14, 0);
const daysAgo = (n) => new Date(Date.UTC(2026, 11, 4) - n * 86400000).toISOString().slice(0, 10);

test('verification age', () => {
  assert.equal(isStale(daysAgo(100), now), true);
  assert.equal(isStale(daysAgo(91), now), true);
  assert.equal(isStale(daysAgo(90), now), false);
  assert.equal(isStale(null, now), true);
  assert.equal(isStale('not-a-date', now), true);
  assert.equal(isStale(daysAgo(-2), now), true);
});

test('opening hours', () => {
  assert.equal(isOpen({ open: '08:30', close: '17:30' }, now), true);
  assert.equal(isOpen({ open: '00:00', close: '24:00' }, now), true);
  assert.equal(isOpen({ open: '15:00', close: '17:00' }, now), false);
  assert.equal(isOpen({ open: '20:00', close: '06:00' }, now), false);
  assert.equal(isOpen({}, now), null);
});

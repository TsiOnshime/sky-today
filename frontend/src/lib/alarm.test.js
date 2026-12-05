import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAlarm, startAlarm, stopAlarm } from './alarm.js';
import { setPin } from './pin.js';

const memory = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), clear: () => map.clear() };
};

test('only the right PIN turns the alert off, even after the phone is erased', async () => {
  const storage = memory();
  await setPin('2580', { storage });
  startAlarm(['a', 'b', 'c', 'd'], storage);
  assert.equal(getAlarm().names.length, 3);
  storage.clear();
  await setPin('1111', { storage });
  assert.equal(await stopAlarm('1111'), 'wrong');
  assert.ok(getAlarm());
  assert.equal(await stopAlarm('2580'), 'ok');
  assert.equal(getAlarm(), null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { wipeEverything } from './wipe.js';

test('clears storage, databases and user caches, keeps offline files', async () => {
  const done = [];
  await wipeEverything({
    localStorage: { clear: () => done.push('local') },
    sessionStorage: { clear: () => done.push('session') },
    indexedDB: { databases: async () => [{ name: 'a' }], deleteDatabase: (n) => done.push(`db:${n}`) },
    caches: { keys: async () => ['workbox-precache-v2', 'user'], delete: async (n) => done.push(`cache:${n}`) },
  });
  assert.deepEqual(done, ['local', 'session', 'db:a', 'cache:user']);
});

test('one failure does not stop the rest', async () => {
  const done = [];
  await wipeEverything({ sessionStorage: { clear: () => done.push('session') } });
  assert.deepEqual(done, ['session']);
});

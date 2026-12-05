import test from 'node:test';
import assert from 'node:assert/strict';
import { aiAllowed, askAssist } from './assist.js';

const answer = (body, ok = true) => async () => ({ ok, json: async () => body });
const base = { isDanger: () => false, online: true };
const good = { danger: false, fallback: false, needs: ['legal'], forms: [], urgency: 'low' };
const run = (extra) => askAssist('SYNTHETIC', { ...base, ...extra });
const never = async () => { throw new Error('must not send'); };

test('danger on the device sends nothing', async () => {
  let sent = false;
  const out = await run({ isDanger: () => true, fetcher: async () => { sent = true; } });
  assert.equal(out.kind, 'danger');
  assert.equal(sent, false);
});
test('offline sends nothing', async () => assert.equal((await run({ online: false, fetcher: never })).kind, 'offline'));
test('valid result', async () => assert.deepEqual((await run({ fetcher: answer(good) })).needs, ['legal']));
test('server danger', async () => assert.equal((await run({ fetcher: answer({ danger: true }) })).kind, 'danger'));
test('unsure replies', async () => {
  for (const body of [{ ...good, fallback: true }, { ...good, needs: ['not_sure'] }, { ...good, needs: [] },
    { ...good, needs: ['x'] }, { ...good, forms: 'x' }, {}]) {
    assert.equal((await run({ fetcher: answer(body) })).kind, 'unsure');
  }
});
test('errors', async () => {
  assert.equal((await run({ fetcher: never })).kind, 'error');
  assert.equal((await run({ fetcher: answer(good, false) })).kind, 'error');
});
test('not for under 18', () => {
  assert.equal(aiAllowed('under18'), false);
  assert.equal(aiAllowed('adult'), true);
});

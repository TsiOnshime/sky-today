import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TEMPLATES, makeContact, templateKey } from './contact.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const en = JSON.parse(read('../data/locales/en.json'));
const contacts = JSON.parse(read('../data/contacts.json'));
const screen = read('../features/trusted-contact/TrustedContactScreen.jsx');

test('every contact is synthetic', () => {
  for (const c of contacts) {
    assert.equal(c.synthetic, true);
    assert.ok(c.name.includes('SYNTHETIC'));
    assert.equal(c.phone, '0900000000');
  }
});

test('exactly the three neutral templates from Appendix D', () => {
  assert.deepEqual(TEMPLATES.map((id) => en[templateKey(id)]), [
    'Please call me when you can.',
    'Can you come by today?',
    'I would like to talk. Are you free this evening?',
  ]);
});

// Changed from the original FR-TC demo: a name and number can be typed, but stay in memory.
// There is still no free message text, no sending and no saving.
test('the screen has no way to send or store anything, and no free message text', () => {
  for (const banned of [/fetch\(/, /XMLHttpRequest/, /sendBeacon/, /sms:/, /tel:/, /localStorage/, /sessionStorage/, /indexedDB/, /CallButton/, /<textarea/]) {
    assert.ok(!banned.test(screen), String(banned));
  }
});

test('makeContact cleans the number and rejects incomplete entries', () => {
  assert.equal(makeContact(' A ', '090 000-0000', 'x').phone, '0900000000');
  assert.equal(makeContact('', '0900000000', 'x'), null);
  assert.equal(makeContact('A', '12ab', 'x'), null);
});

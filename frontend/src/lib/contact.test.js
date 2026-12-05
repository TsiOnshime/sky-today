import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TEMPLATES, templateKey } from './contact.js';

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

test('the screen has no way to send, store or type anything', () => {
  for (const banned of [/fetch\(/, /XMLHttpRequest/, /sendBeacon/, /sms:/, /tel:/, /localStorage/, /sessionStorage/, /indexedDB/, /<input/, /<textarea/]) {
    assert.ok(!banned.test(screen), String(banned));
  }
});

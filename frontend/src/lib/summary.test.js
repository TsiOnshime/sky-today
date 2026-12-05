import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { OPTIONS, initialSummary, optionKey, summaryLines, summaryText } from './summary.js';

const en = JSON.parse(readFileSync(new URL('../data/locales/en.json', import.meta.url), 'utf8'));
const tr = (key) => en[key] ?? key;
const names = { am: 'አማርኛ' };
const session = { language: 'am', triage: { forms: ['physical'], needs: ['legal', 'not_sure'], region: 'Sample Zone A', age: null } };

test('prefills from triage and ignores "not sure"', () => {
  const form = initialSummary(session);
  assert.deepEqual(form.happened, ['physical']);
  assert.deepEqual(form.needs, ['legal']);
  assert.equal(form.region, 'Sample Zone A');
  assert.equal(form.age, '');
});

test('blank answers are left out of the card', () => {
  const empty = initialSummary({ language: 'am', triage: { forms: [], needs: [], region: null, age: null } });
  assert.deepEqual(summaryLines(empty, tr, names), ['Preferred language: አማርኛ']);
});

test('"do not contact me" never shows a way to contact', () => {
  const form = { ...initialSummary(session), time: 'none', way: 'call' };
  const text = summaryText('T', summaryLines(form, tr, names));
  assert.ok(text.includes('Do not contact me'));
  assert.ok(!text.includes('Phone call'));
});

test('every option and field has an English string', () => {
  for (const [field, values] of Object.entries(OPTIONS)) {
    for (const v of values) assert.ok(en[optionKey[field](v)], optionKey[field](v));
  }
  for (const f of ['happened', 'when', 'risk', 'needs', 'region', 'time', 'way', 'language', 'age', 'centre']) {
    assert.ok(en[`summary.field.${f}`], f);
  }
});

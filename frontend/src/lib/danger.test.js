import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isDanger } from './danger.js';

const data = JSON.parse(readFileSync(new URL('../data/danger.json', import.meta.url), 'utf8'));

test('catches basics with no backend', () => {
  assert.ok(isDanger('SYNTHETIC: he has a KNIFE!', data));
  assert.ok(isDanger('I don’t want to live', data));
  assert.ok(isDanger('ቢላ ይዟል', data));
});
test('Amharic spelling variants match', () => assert.ok(isDanger('መሞት እፈልጋለሁ'.replace('ሁ', 'ሁ።'), data)
  && isDanger('ራሴን ማጥፋት', data) && isDanger('ራሤን ማጥፋት', data)));
test('whole words only in English', () => {
  assert.ok(!isDanger('I have begun to improve my skills', data));
  assert.ok(!isDanger('where is legal aid', data));
  assert.ok(!isDanger('', data));
});

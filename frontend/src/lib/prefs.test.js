import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLanguage, saveLanguage } from './prefs.js';

const box = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };

test('saves and loads the language', () => { const s = box(); saveLanguage('om', s); assert.equal(loadLanguage(s), 'om'); });
test('ignores unknown codes', () => { const s = box(); saveLanguage('xx', s); assert.equal(loadLanguage(s), null); });
test('broken storage does not throw', () => {
  const s = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } };
  saveLanguage('am', s); assert.equal(loadLanguage(s), null);
});

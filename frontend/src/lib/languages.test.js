import test from 'node:test';
import assert from 'node:assert/strict';
import { isReady, requiredKeys } from './languages.js';

const en = { 'safety.exit': 'Quick Exit', 'dir.title': 'Services' };

test('only core strings are required', () => assert.deepEqual(requiredKeys(en), ['safety.exit']));
test('incomplete language is not ready', () => assert.equal(isReady('om', {}, en), false));
test('complete core strings are enough', () => assert.equal(isReady('om', { 'safety.exit': 'x' }, en), true));
test('Amharic is always offered', () => assert.equal(isReady('am', {}, en), true));

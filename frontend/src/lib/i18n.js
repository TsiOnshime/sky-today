// Owner: Venusia. Missing strings fall back to Amharic, then the English draft, then the key.
import am from '../data/locales/am.json';
import en from '../data/locales/en.json';
import om from '../data/locales/om.json';
import ti from '../data/locales/ti.json';
import { isReady } from './languages.js';

const tables = { am, om, ti, en };
const reported = new Set();

export function t(language, key) {
  const own = tables[language]?.[key];
  if (own) return own;
  if (import.meta.env.DEV && !reported.has(`${language}:${key}`)) {
    reported.add(`${language}:${key}`);
    console.warn(`Missing string: ${language} ${key}`);
  }
  return am[key] || en[key] || key;
}

export const languageReady = (code) => isReady(code, tables[code], en);

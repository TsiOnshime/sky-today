// Owner: Venusia. Missing strings fall back to Amharic, then English draft, then the key.
import am from '../data/locales/am.json';
import en from '../data/locales/en.json';
import om from '../data/locales/om.json';
import ti from '../data/locales/ti.json';

const tables = { am, om, ti, en };

export function t(language, key) {
  return tables[language]?.[key] ?? am[key] ?? en[key] ?? key;
}

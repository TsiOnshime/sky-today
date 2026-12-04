import * as i18n from '../../lib/i18n';
import en from './triage.en.json';


const lookup = i18n.t ?? i18n.default?.t ?? i18n.default ?? (() => undefined);

// Uses your locale file if the key exists, otherwise English from triage.en.json.
export function tx(key) {
  let v;
  try { v = typeof lookup === 'function' ? lookup(key) : undefined; } catch { v = undefined; }
  return typeof v === 'string' && v && v !== key ? v : (en[key] ?? key);
}
// Pure menu logic (spec Appendix C). Holds state in memory only; stores and sends nothing.
import { matchServices } from './match.js';

export const LIMIT = 160;
export const CODE = '*000#';
export const LANGUAGES = ['am', 'om', 'ti'];
export const NEEDS = ['medical', 'legal', 'safe_place', 'talk'];
// regions.json is {regions: [{id, name}]}; plain lists of names also work.
const regionList = (data) => (data.regions.regions ?? data.regions).map((r) => (typeof r === 'string' ? { id: r, name: r } : r));
const PAGE = 5; // keys 1-5; 9 is emergency, 0 is more or exit

export const start = () => ({ step: 'language', language: 'am', need: null, region: null, page: 0, index: 0, invalid: false });

export function findServices(state, { directory, rules }) {
  const triage = { safe: true, needs: [state.need], forms: [], region: state.region, age: null };
  const matched = matchServices(triage, directory, rules).services;
  if (matched.length) return matched;
  // Fallback while matching returns nothing: same rule table, this region first.
  const ofType = directory.filter((s) => rules.needToType[state.need].includes(s.type));
  const local = ofType.filter((s) => s.region === state.region);
  return local.length ? local : ofType;
}

export function press(state, raw, data) {
  const input = String(raw).trim();
  const s = { ...state, invalid: false };
  const bad = { ...state, invalid: true };
  const n = /^[1-9]$/.test(input) ? Number(input) : null;
  if (s.step === 'end') return input === CODE ? start() : s;

  if (s.step === 'region') {
    const pages = Math.ceil(regionList(data).length / PAGE);
    if (input === '0' && pages > 1) return { ...s, page: (s.page + 1) % pages };
    if (n && n <= PAGE) {
      const region = regionList(data)[s.page * PAGE + n - 1];
      return region ? { ...s, region: region.id, step: 'result', index: 0 } : bad;
    }
  }
  if (input === '0') return { ...start(), step: 'end', language: s.language };
  if (input === '9') return { ...s, step: 'emergency' };

  if (s.step === 'language' && n && n <= LANGUAGES.length) return { ...s, language: LANGUAGES[n - 1], step: 'safe' };
  if (s.step === 'safe' && n === 1) return { ...s, step: 'need' };
  if (s.step === 'safe' && n === 2) return { ...s, step: 'emergency' };
  if (s.step === 'need' && n && n <= NEEDS.length) return { ...s, need: NEEDS[n - 1], step: 'region' };
  if (s.step === 'result' && n === 1) return { ...s, index: (s.index + 1) % findServices(s, data).length };
  // From the danger numbers she can choose to continue.
  if (s.step === 'emergency' && n === 1) return { ...s, step: 'need' };
  return bad;
}

export function render(state, data, tr) {
  const t = (key) => tr(state.language, `ussd.${key}`);
  const footer = `9 ${t('emergency')}\n0 ${t('exit')}`;
  let body;
  if (state.step === 'language') body = `1 አማርኛ\n2 Afaan Oromoo\n3 ትግርኛ\n${footer}`;
  else if (state.step === 'safe') body = `${t('safe')}\n1 ${t('yes')}\n2 ${t('no')}\n${footer}`;
  else if (state.step === 'need') body = `${t('need')}\n${NEEDS.map((k, i) => `${i + 1} ${t(k)}`).join('\n')}\n${footer}`;
  else if (state.step === 'region') {
    const all = regionList(data);
    const list = all.slice(state.page * PAGE, (state.page + 1) * PAGE);
    const more = all.length > PAGE;
    body = `${t('region')}\n${list.map((r, i) => `${i + 1} ${r.name}`).join('\n')}\n9 ${t('emergency')}\n0 ${t(more ? 'more' : 'exit')}`;
  } else if (state.step === 'result') {
    const found = findServices(state, data);
    const s = found[state.index];
    const away = s.region.toLowerCase().replace(/[\s-]+/g, '_') === state.region ? '' : `${s.region}\n`;
    const hours = s.hours.open ? `${s.hours.open}-${s.hours.close}` : t('unknown');
    const next = found.length > 1 ? `1 ${t('next')}\n` : '';
    body = `${s.name}\n${away}${s.phone}\n${hours} ${t(s.cost)}\n${next}${footer}`;
  } else if (state.step === 'emergency') body = `${t('call')}\n991\n7711\n1 ${t('continue')}\n0 ${t('exit')}`;
  else body = `${t('ended')}\n991, 7711\n${CODE}`;
  return state.invalid ? `${t('invalid')}\n${body}` : body;
}

// Owners: Venusia (rules) and Tsion (directory). Contract: docs/CONTRACTS.md.
// Must stay deterministic. No AI here. No storage, no clock, no randomness.
//
// matchServices(triage, directory, rules) ->
//   { services, hotlineIds, outOfRegion, flags, notes }
// triage = { needs[], happened[] (or forms[]), region, age }

const asArray = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
const uniq = (a) => [...new Set(a)];
export const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');

const isLine = (e) => norm(e.type) === 'hotline' || String(e.id ?? '').startsWith('line-');
const byScoreThenId = (a, b) =>
  b.score - a.score || String(a.entry.id).localeCompare(String(b.entry.id));

function poolFor(list, regionId, national) {
  return list.filter((e) => {
    const r = norm(e.region);
    return r === regionId || national.includes(r);
  });
}

function choosePool(list, regionId, rules) {
  const national = (rules.nationalRegionValues ?? []).map(norm);
  if (!regionId) return { pool: list, outOfRegion: false };

  const own = poolFor(list, regionId, national);
  if (own.length) return { pool: own, outOfRegion: false };

  for (const near of rules.nearestRegion?.[regionId] ?? []) {
    const p = poolFor(list, norm(near), national);
    if (p.length) return { pool: p, outOfRegion: true };
  }
  return { pool: list, outOfRegion: true };   // last resort: never empty
}

export function matchServices(triage = {}, directory = [], rules = {}) {
  const entries = Array.isArray(directory) ? directory : directory?.entries ?? directory?.services ?? [];
  const list = entries.filter((e) => !isLine(e));
  const w = rules.weights ?? { need: 3, situation: 1, tag: 1, general: 1, childProtection: 10 };
  const needMap = rules.needToType ?? rules.needToTypes ?? {};
  const situationTypes = rules.situationToTypes ?? {};
  const situationTags = rules.situationToTags ?? {};

  const needs = uniq(asArray(triage.needs).map(norm));
  const happened = uniq(asArray(triage.happened ?? triage.forms).map(norm));
  const regionId = triage.region ? norm(triage.region) : null;
  const under18 = /^under_?18$/.test(norm(triage.age));

  const typeScore = {};
  const tagScore = {};
  const add = (m, k, n) => { m[k] = (m[k] ?? 0) + n; };

  for (const n of needs) for (const t of needMap[n] ?? []) add(typeScore, t, w.need);
  for (const s of happened) {
    for (const t of situationTypes[s] ?? []) add(typeScore, t, w.situation);
    for (const g of situationTags[s] ?? []) add(tagScore, g, w.tag);
  }
  const generalPath =
    needs.includes('not_sure') ||
    (!needs.some((n) => needMap[n]) && !happened.some((s) => situationTypes[s]));
  if (generalPath) for (const t of rules.generalPath ?? []) add(typeScore, t, w.general);

  const { pool, outOfRegion } = choosePool(list, regionId, rules);

  const ranked = pool
    .map((entry) => {
      const tags = asArray(entry.services).map(norm);
      let score = typeScore[norm(entry.type)] ?? 0;
      for (const [tag, n] of Object.entries(tagScore)) if (tags.includes(tag)) score += n;
      if (under18 && tags.includes(rules.childProtectionTag ?? 'child_protection')) score += w.childProtection;
      return { entry, score };
    })
    .sort(byScoreThenId);

  const max = rules.maxServices ?? 3;
  const min = rules.minServices ?? 2;
  const relevant = ranked.filter((r) => r.score > 0);
  const picked = [];
  const seen = new Set();
  for (const r of relevant) {                       // one per relevant type first
    if (picked.length >= max) break;
    const t = norm(r.entry.type);
    if (!seen.has(t)) { picked.push(r); seen.add(t); }
  }
  for (const r of relevant) {                       // then fill
    if (picked.length >= max) break;
    if (!picked.includes(r)) picked.push(r);
  }
  for (const r of ranked) {                         // then pad up to the minimum
    if (picked.length >= min) break;
    if (!picked.includes(r)) picked.push(r);
  }
  picked.sort(byScoreThenId);
  const services = picked.map((r) => r.entry);

  const hotlineIds = uniq([
    ...(rules.alwaysShow ?? []),
    ...happened.flatMap((s) => rules.formExtras?.[s] ?? []),
  ]);

  const flags = {
    under18,
    generalPath,
    onlineSafetyCard: happened.some((s) => rules.situationCards?.[s] === 'online_safety'),
  };
  const notes = [];
  if (under18) notes.push('triage.note.under18');
  if (outOfRegion) notes.push('triage.note.regionFallback');
  if (!regionId) notes.push('triage.note.regionSkipped');
  if (!services.length) notes.push('triage.note.noServices');

  return { services, hotlineIds, outOfRegion, flags, notes };
}
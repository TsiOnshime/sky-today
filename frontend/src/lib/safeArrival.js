// Safe arrival: pure helpers and the API client. Contract: docs/safe-arrival-contract.md
// The server needs only a name, phone numbers and an arrival time. No place is ever sent or saved.
// The one thing kept on this phone while a trip is on is {id, token, arrive, alert} under a neutral
// key, like the PIN record. It is removed on check-in or cancel, and by Delete everything (lib/wipe.js).

export const KEY = 'wx.t';
export const QUICK_MINUTES = [30, 60, 120, 180]; // quick picks on the form
export const STEP_MINUTES = 15; // the time list moves in 15 minute steps, like Google Calendar
export const MIN_AHEAD = 15; // earliest arrival offered, minutes from now
export const MIN_VALID = 5; // still accepted if she waited a little before tapping Start
export const MAX_MINUTES = 240; // latest arrival offered: 4 hours from now
export const ALERT_AFTER_MINUTES = 60; // contacts are texted this long after the arrival time
export const EXTEND_MINUTES = 30;
export const MAX_CONTACTS = 5;
export const MAX_NAME = 40;

// Same rule as the server: letters, numbers, spaces, ' and -. No ":" "/" "." so a name cannot hold a link.
const NAME_RE = /^[\p{L}\p{N}_ '\-]+$/u;

export const cleanName = (name) => String(name ?? '').trim();
export const validName = (name) => {
  const n = cleanName(name);
  return n.length > 0 && [...n].length <= MAX_NAME && NAME_RE.test(n);
};

// Ethiopian mobile numbers (0911..., 0711..., +251911..., 251911...) and other international numbers
// written with +. Returns an E.164 string, or null if it cannot be one.
export function toE164(raw) {
  const text = String(raw ?? '').replace(/[\s\-().]/g, '');
  const local = /^(?:\+251|00251|251|0)?([79]\d{8})$/.exec(text);
  if (local) return `+251${local[1]}`;
  if (/^(\+|00)?251/.test(text)) return null; // an Ethiopian number of the wrong length
  return /^\+[1-9]\d{7,14}$/.test(text) ? text : null;
}

/** {phones} when every filled row is a good number and at least one is filled, else null. */
export function readPhones(rows) {
  const filled = rows.map((r) => String(r ?? '').trim()).filter(Boolean);
  if (filled.length === 0 || filled.length > MAX_CONTACTS) return null;
  const phones = filled.map(toE164);
  if (phones.some((p) => p === null)) return null;
  return [...new Set(phones)];
}

/** The times she can pick, every 15 minutes, from at least 15 minutes ahead up to 4 hours ahead. */
export function arrivalOptions(now = Date.now()) {
  const step = STEP_MINUTES * 60000;
  const options = [];
  for (let at = Math.ceil((now + MIN_AHEAD * 60000) / step) * step; at <= now + MAX_MINUTES * 60000; at += step) {
    options.push({ at, minutes: Math.round((at - now) / 60000) });
  }
  return options;
}

/** The option closest to "this many minutes from now". */
export const nearestOption = (options, minutes) =>
  options.reduce((best, o) => (Math.abs(o.minutes - minutes) < Math.abs(best.minutes - minutes) ? o : best), options[0]);

/** 0 for today, 1 for tomorrow, by the phone's own calendar day. */
export function dayOffset(at, now = Date.now()) {
  const day = (ms) => { const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()); };
  return Math.round((day(at) - day(now)) / 86400000);
}

export const dateLabel = (at, locale) =>
  new Date(at).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });

export const arrivalIso = (minutes, now = Date.now()) => new Date(now + minutes * 60000).toISOString();
export const minutesLeft = (iso, now = Date.now()) => Math.max(0, Math.ceil((Date.parse(iso) - now) / 60000));

/** 'waiting' before the expected arrival, 'due' after it, 'late' once the contacts are due to be texted. */
export function phase(trip, now = Date.now()) {
  if (now >= Date.parse(trip.alert)) return 'late';
  if (now >= Date.parse(trip.arrive)) return 'due';
  return 'waiting';
}

// 24-hour clock on purpose: the Ethiopian 12-hour clock is six hours off, so "7:30" would be ambiguous.
export const clock = (iso, locale) =>
  new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });

// --- the one record kept on the phone -------------------------------------------------------------

export const storageOrNull = () => {
  try { return globalThis.localStorage ?? null; } catch { return null; }
};

export function readTrip(storage) {
  try {
    const rec = JSON.parse(storage.getItem(KEY));
    const ok = rec && ['id', 'token', 'arrive', 'alert'].every((k) => typeof rec[k] === 'string' && rec[k]);
    return ok ? { id: rec.id, token: rec.token, arrive: rec.arrive, alert: rec.alert } : null;
  } catch {
    return null;
  }
}

export function saveTrip(storage, trip) {
  try {
    storage.setItem(KEY, JSON.stringify({ id: trip.id, token: trip.token, arrive: trip.arrive, alert: trip.alert }));
    return readTrip(storage) !== null;
  } catch {
    return false;
  }
}

export function clearTrip(storage) {
  try { storage?.removeItem(KEY); } catch { /* Delete everything clears it too */ }
}

// --- the server -----------------------------------------------------------------------------------

const KINDS = { 400: 'invalid', 404: 'closed', 409: 'conflict', 429: 'limited', 503: 'unavailable' };

/** {kind: 'ok', data} or {kind: 'offline' | 'invalid' | 'closed' | 'conflict' | 'limited' | 'unavailable' | 'error'} */
async function call(path, { method = 'GET', token, body, fetcher = globalThis.fetch, online = globalThis.navigator?.onLine !== false, signal } = {}) {
  if (!online) return { kind: 'offline' };
  try {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers['X-Trip-Token'] = token; // a header, never the URL, so it stays out of access logs
    const response = await fetcher(`/api/safe-arrival/${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal,
    });
    if (response.ok) return { kind: 'ok', data: await response.json() };
    return { kind: KINDS[response.status] ?? 'error' };
  } catch {
    return { kind: 'error' };
  }
}

/** Starts a trip. Give the arrival as `at` (a time, in ms) or as `minutes` from now. On success: {kind: 'ok', trip: {id, token, arrive, alert}}. Nothing else is sent. */
export async function startTrip({ name, minutes, at, phones }, deps = {}) {
  const ahead = at === undefined ? minutes : Math.round((at - (deps.now ?? Date.now())) / 60000);
  if (!validName(name) || !Number.isInteger(ahead) || ahead < MIN_VALID || ahead > MAX_MINUTES || !phones?.length) return { kind: 'invalid' };
  const result = await call('', {
    method: 'POST',
    body: { name: cleanName(name), expected_arrival: at === undefined ? arrivalIso(minutes, deps.now) : new Date(at).toISOString(), contacts: phones },
    ...deps,
  });
  if (result.kind !== 'ok') return result;
  const { id, token, expected_arrival: arrive, alert_at: alert } = result.data;
  return { kind: 'ok', trip: { id, token, arrive, alert } };
}

export const tripStatus = (trip, deps) => call(`${trip.id}/`, { token: trip.token, ...deps });
export const markSafe = (trip, deps) => call(`${trip.id}/arrived/`, { method: 'POST', token: trip.token, ...deps });
export const stopTrip = (trip, deps) => call(`${trip.id}/cancel/`, { method: 'POST', token: trip.token, ...deps });
export async function extendTrip(trip, minutes = EXTEND_MINUTES, deps = {}) {
  const result = await call(`${trip.id}/extend/`, { method: 'POST', token: trip.token, body: { minutes }, ...deps });
  if (result.kind !== 'ok') return result;
  return { kind: 'ok', trip: { ...trip, arrive: result.data.expected_arrival, alert: result.data.alert_at }, status: result.data.status };
}
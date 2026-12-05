import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  ALERT_AFTER_MINUTES, KEY, MAX_MINUTES, QUICK_MINUTES, arrivalIso, arrivalOptions, dayOffset, nearestOption, clearTrip, clock, extendTrip, markSafe, minutesLeft, phase,
  readPhones, readTrip, saveTrip, startTrip, stopTrip, toE164, tripStatus, validName,
} from './safeArrival.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k), data };
};
const reply = (status, body = {}) => async () => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const TRIP = { id: 'abc', token: 'secret', arrive: '2026-12-05T20:00:00Z', alert: '2026-12-05T21:00:00Z' };

test('phone numbers become E.164', () => {
  for (const good of ['0911223344', '0911 22 33 44', '+251911223344', '251911223344', '00251911223344', '0711-223-344', '911223344']) {
    assert.equal(toE164(good).length, 13, good);
    assert.ok(toE164(good).startsWith('+2519') || toE164(good).startsWith('+2517'), good);
  }
  assert.equal(toE164('0911223344'), '+251911223344');
  assert.equal(toE164('+14155550123'), '+14155550123');
  for (const bad of ['', '0111223344', '09112233', 'abc', '+0123', '+25191122334455', null]) assert.equal(toE164(bad), null, String(bad));
});

test('readPhones: needs one good number, ignores blank rows, drops duplicates', () => {
  assert.deepEqual(readPhones(['0911223344', '', '+251911223344']), ['+251911223344']);
  assert.equal(readPhones(['']), null);
  assert.equal(readPhones(['0911223344', 'nope']), null);
  assert.equal(readPhones(Array.from({ length: 6 }, (_, i) => `09112233${40 + i}`)), null);
});

test('names follow the server rule', () => {
  for (const ok of ['Jane', 'Mary-Ann', "O'Neil", 'ትዕግሥት', 'Abebech 2']) assert.ok(validName(ok), ok);
  for (const bad of ['', '   ', 'see evil.com', 'a/b', 'x:y', 'x'.repeat(41)]) assert.ok(!validName(bad), bad);
});

test('the record on the phone holds only the four fields, and bad records are ignored', () => {
  const store = memory();
  assert.equal(saveTrip(store, { ...TRIP, place: 'home', phones: ['+251911223344'] }), true);
  assert.deepEqual(Object.keys(JSON.parse(store.data.get(KEY))).sort(), ['alert', 'arrive', 'id', 'token']);
  assert.deepEqual(readTrip(store), TRIP);
  store.data.set(KEY, '{"id":1}');
  assert.equal(readTrip(store), null);
  store.data.set(KEY, 'not json');
  assert.equal(readTrip(store), null);
  clearTrip(store);
  assert.equal(store.data.size, 0);
});

test('saving fails cleanly when storage is missing or throws', () => {
  assert.equal(saveTrip(null, TRIP), false);
  assert.equal(saveTrip({ setItem() { throw new Error('full'); }, getItem: () => null }, TRIP), false);
  assert.equal(readTrip(null), null);
});

test('start sends only name, arrival time and numbers, with no cookies, no referrer, no caching', async () => {
  let seen;
  const fetcher = async (url, init) => { seen = { url, init }; return reply(201, { id: 'abc', token: 'secret', expected_arrival: TRIP.arrive, alert_at: TRIP.alert })(); };
  const now = Date.UTC(2026, 11, 5, 19, 0, 0);
  const result = await startTrip({ name: ' Jane ', minutes: 60, phones: ['+251911223344'] }, { fetcher, online: true, now });
  assert.equal(result.kind, 'ok');
  assert.deepEqual(result.trip, TRIP);
  assert.equal(seen.url, '/api/safe-arrival/');
  assert.deepEqual(JSON.parse(seen.init.body), { name: 'Jane', expected_arrival: '2026-12-05T20:00:00.000Z', contacts: ['+251911223344'] });
  assert.equal(seen.init.credentials, 'omit');
  assert.equal(seen.init.referrerPolicy, 'no-referrer');
  assert.equal(seen.init.cache, 'no-store');
});

test('start refuses bad input without calling the server', async () => {
  const fetcher = () => { throw new Error('must not be called'); };
  for (const input of [{ name: '', minutes: 60, phones: ['+251911223344'] }, { name: 'Jane', minutes: 3, phones: ['+251911223344'] }, { name: 'Jane', minutes: 500, phones: ['+251911223344'] }, { name: 'Jane', minutes: 60, phones: [] }]) {
    assert.equal((await startTrip(input, { fetcher, online: true })).kind, 'invalid');
  }
});

test('server answers map to plain kinds', async () => {
  const kinds = async (status) => (await tripStatus(TRIP, { fetcher: reply(status), online: true })).kind;
  assert.equal(await kinds(404), 'closed');
  assert.equal(await kinds(503), 'unavailable');
  assert.equal(await kinds(429), 'limited');
  assert.equal(await kinds(409), 'conflict');
  assert.equal(await kinds(400), 'invalid');
  assert.equal(await kinds(500), 'error');
  assert.equal((await tripStatus(TRIP, { fetcher: () => { throw new Error('down'); }, online: true })).kind, 'error');
  assert.equal((await tripStatus(TRIP, { fetcher: reply(200), online: false })).kind, 'offline');
});

test('the token travels in a header, never in the URL or the body', async () => {
  const calls = [];
  const fetcher = async (url, init) => { calls.push({ url, init }); return reply(200, { status: 'active', expected_arrival: TRIP.arrive, alert_at: TRIP.alert })(); };
  await tripStatus(TRIP, { fetcher, online: true });
  await markSafe(TRIP, { fetcher, online: true });
  await stopTrip(TRIP, { fetcher, online: true });
  await extendTrip(TRIP, 30, { fetcher, online: true });
  assert.deepEqual(calls.map((c) => c.url), ['/api/safe-arrival/abc/', '/api/safe-arrival/abc/arrived/', '/api/safe-arrival/abc/cancel/', '/api/safe-arrival/abc/extend/']);
  for (const c of calls) {
    assert.equal(c.init.headers['X-Trip-Token'], 'secret');
    assert.ok(!c.url.includes('secret'));
    assert.ok(!String(c.init.body ?? '').includes('secret'));
  }
  assert.deepEqual(JSON.parse(calls[3].init.body), { minutes: 30 });
});

test('extend returns the updated trip', async () => {
  const body = { status: 'active', expected_arrival: '2026-12-05T20:30:00Z', alert_at: '2026-12-05T21:30:00Z' };
  const result = await extendTrip(TRIP, 30, { fetcher: reply(200, body), online: true });
  assert.deepEqual(result.trip, { ...TRIP, arrive: body.expected_arrival, alert: body.alert_at });
});

test('time helpers', () => {
  const t0 = Date.parse(TRIP.arrive);
  assert.equal(arrivalIso(30, t0), '2026-12-05T20:30:00.000Z');
  assert.equal(phase(TRIP, t0 - 1), 'waiting');
  assert.equal(phase(TRIP, t0), 'due');
  assert.equal(phase(TRIP, Date.parse(TRIP.alert)), 'late');
  assert.equal(minutesLeft(TRIP.alert, t0), 60);
  assert.equal(minutesLeft(TRIP.alert, t0 + 1e9), 0);
  assert.match(clock('2026-12-05T19:30:00Z', 'en'), /^\d{2}:\d{2}$/); // 24-hour clock, never "7:30 PM"
  assert.equal(ALERT_AFTER_MINUTES, 60);
});

test('start can send an exact arrival time, so the list and the saved trip agree', async () => {
  let body;
  const fetcher = async (_url, init) => { body = JSON.parse(init.body); return reply(201, { id: 'abc', token: 'secret', expected_arrival: TRIP.arrive, alert_at: TRIP.alert })(); };
  const now = Date.UTC(2026, 11, 5, 19, 0, 20);
  const at = Date.UTC(2026, 11, 5, 19, 45, 0);
  assert.equal((await startTrip({ name: 'Jane', at, phones: ['+251911223344'] }, { fetcher, online: true, now })).kind, 'ok');
  assert.equal(body.expected_arrival, '2026-12-05T19:45:00.000Z');
  const refused = () => { throw new Error('must not be called'); };
  assert.equal((await startTrip({ name: 'Jane', at: now + 60000, phones: ['+251911223344'] }, { fetcher: refused, online: true, now })).kind, 'invalid');
  assert.equal((await startTrip({ name: 'Jane', at: now + (MAX_MINUTES + 10) * 60000, phones: ['+251911223344'] }, { fetcher: refused, online: true, now })).kind, 'invalid');
});

test('the time list moves in 15 minute steps, from 15 minutes to 4 hours ahead', () => {
  const now = new Date(2026, 11, 5, 19, 7, 0).getTime();
  const options = arrivalOptions(now);
  assert.equal(options[0].minutes, 23); // 19:30 is the first quarter hour at least 15 minutes away
  assert.ok(options.every((o) => new Date(o.at).getMinutes() % 15 === 0 && o.minutes >= 15 && o.minutes <= MAX_MINUTES));
  assert.ok(options.every((o, i) => i === 0 || o.at - options[i - 1].at === 15 * 60000));
  assert.ok(options.length >= 14);
  for (const q of QUICK_MINUTES) assert.ok(Math.abs(nearestOption(options, q).minutes - q) <= 8, String(q));
});

test('the day label knows today from tomorrow', () => {
  const now = new Date(2026, 11, 5, 23, 0, 0).getTime();
  assert.equal(dayOffset(new Date(2026, 11, 5, 23, 45).getTime(), now), 0);
  assert.equal(dayOffset(new Date(2026, 11, 6, 0, 15).getTime(), now), 1);
});

test('every trip string exists in English and Amharic, with no duplicate keys', () => {
  const enRaw = read('../data/locales/en.json');
  const amRaw = read('../data/locales/am.json');
  const keys = (raw) => [...raw.matchAll(/^\s*"([^"]+)"\s*:/gm)].map((m) => m[1]);
  assert.equal(keys(amRaw).length, new Set(keys(amRaw)).size);
  const en = JSON.parse(enRaw);
  const am = JSON.parse(amRaw);
  const used = new Set();
  for (const file of ['TripForm.jsx', 'ActiveTrip.jsx', 'SafeArrivalScreen.jsx', 'timeText.js']) {
    const source = read(`../features/safe-arrival/${file}`);
    for (const m of source.matchAll(/'(trip\.[\w.]+)'/g)) used.add(m[1]);
  }
  for (const m of QUICK_MINUTES) used.add(`trip.quick.${m}`);
  for (const k of ['home.trip', 'home.trip.sub', 'home.trip.on', 'home.trip.open']) used.add(k);
  for (const k of used) {
    assert.ok(en[k], `en ${k}`);
    assert.ok(am[k], `am ${k}`);
  }
});

test('the home page opens safe arrival and Back returns home', () => {
  assert.match(read('../features/home/HomeScreen.jsx'), /\['trip', 'trip',/);
  assert.match(read('../features/safe-arrival/SafeArrivalScreen.jsx'), /go\('home'\)/);
});

test('the screens keep no place, never log, and touch storage only through the lib', () => {
  for (const file of ['TripForm.jsx', 'ActiveTrip.jsx', 'SafeArrivalScreen.jsx', 'timeText.js']) {
    const source = read(`../features/safe-arrival/${file}`);
    for (const banned of [/console\./, /sessionStorage/, /indexedDB/, /document\.cookie/, /localStorage/, /geolocation/, /sendBeacon/]) {
      assert.ok(!banned.test(source), `${file} ${banned}`);
    }
  }
});
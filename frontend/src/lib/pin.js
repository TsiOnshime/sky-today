// PIN lock for the decoy. Only one small record is ever saved on the phone:
//   s = random salt, h = PBKDF2 hash of the PIN, f = wrong tries so far, u = lockout end time.
// The PIN itself is never stored. Delete everything (lib/wipe.js) clears localStorage, so it removes the PIN too.
export const PIN_KEY = "wx.p"; // neutral name on purpose
const KEY = PIN_KEY;
export const PIN_MIN = 4;
export const PIN_MAX = 6;
export const MAX_TRIES = 5;
export const LOCK_MS = 15 * 60 * 1000;
const ITERATIONS = 150000;

export const isValidPin = (pin) =>
  typeof pin === "string" && /^\d{4,6}$/.test(pin);

function read(storage) {
  try {
    const rec = JSON.parse(storage.getItem(KEY));
    const ok =
      rec &&
      typeof rec.s === "string" &&
      typeof rec.h === "string" &&
      Number.isInteger(rec.f) &&
      Number.isFinite(rec.u);
    return ok ? rec : null;
  } catch {
    return null;
  }
}

const toB64 = (bytes) => btoa(String.fromCharCode(...bytes));
const fromB64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function derive(pin, salt, crypto) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    key,
    256,
  );
  return new Uint8Array(bits);
}

// Compares every byte, so the time taken does not show how much matched.
function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function hasPin(storage = globalThis.localStorage) {
  return read(storage) !== null;
}

// Time (ms since 1970) when the lockout ends, or 0 when not locked.
export function lockedUntil(
  storage = globalThis.localStorage,
  now = Date.now(),
) {
  const rec = read(storage);
  return rec && rec.u > now ? rec.u : 0;
}

export const isLocked = (storage, now) => lockedUntil(storage, now) > 0;

// Saves a new PIN. Resolves false (and saves nothing) if the PIN is invalid or storage fails.
export async function setPin(
  pin,
  { storage = globalThis.localStorage, crypto = globalThis.crypto } = {},
) {
  if (!isValidPin(pin)) return false;
  try {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derive(pin, salt, crypto);
    storage.setItem(
      KEY,
      JSON.stringify({ s: toB64(salt), h: toB64(hash), f: 0, u: 0 }),
    );
    return true;
  } catch {
    return false;
  }
}

// 'ok' | 'wrong' | 'locked'. The 5th wrong try starts the lockout and answers 'locked'.
export async function checkPin(
  pin,
  {
    storage = globalThis.localStorage,
    crypto = globalThis.crypto,
    now = Date.now(),
  } = {},
) {
  const rec = read(storage);
  if (!rec) return "wrong";
  if (rec.u > now) return "locked";
  let good = false;
  try {
    good = sameBytes(
      await derive(String(pin), fromB64(rec.s), crypto),
      fromB64(rec.h),
    );
  } catch {
    good = false;
  }
  const next = { ...rec };
  let answer = "ok";
  if (good) {
    next.f = 0;
    next.u = 0;
  } else {
    next.f = rec.f + 1;
    answer = "wrong";
    if (next.f >= MAX_TRIES) {
      next.f = 0;
      next.u = now + LOCK_MS;
      answer = "locked";
    }
  }
  try {
    storage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* if the count cannot be saved, the answer is still given */
  }
  return answer;
}

import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import {
  isValidPin,
  hasPin,
  lockedUntil,
  isLocked,
  setPin,
  checkPin,
  LOCK_MS,
  MAX_TRIES,
} from "./pin.js";
import { wipeEverything } from "./wipe.js";

const fakeStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    clear: () => map.clear(),
    dump: () => Object.fromEntries(map),
  };
};
const make = () => ({ storage: fakeStorage(), crypto: webcrypto });

test("only 4 to 6 digits are valid", () => {
  for (const ok of ["1234", "12345", "123456", "0000"])
    assert.equal(isValidPin(ok), true, ok);
  for (const bad of ["", "123", "1234567", "12a4", "12 34", "١٢٣٤", null, 1234])
    assert.equal(isValidPin(bad), false, String(bad));
});

test("an invalid PIN saves nothing", async () => {
  const env = make();
  assert.equal(await setPin("123", env), false);
  assert.deepEqual(env.storage.dump(), {});
  assert.equal(hasPin(env.storage), false);
});

test("storage holds only salt, hash, tries and lockout time, never the PIN", async () => {
  const env = make();
  assert.equal(await setPin("739204", env), true);
  const raw = Object.values(env.storage.dump());
  assert.equal(raw.length, 1);
  assert.ok(!raw[0].includes("739204"));
  assert.deepEqual(Object.keys(JSON.parse(raw[0])).sort(), [
    "f",
    "h",
    "s",
    "u",
  ]);
  assert.equal(hasPin(env.storage), true);
});

test("the same PIN gets a different salt and hash each time", async () => {
  const a = make();
  const b = make();
  await setPin("4821", a);
  await setPin("4821", b);
  assert.notEqual(
    Object.values(a.storage.dump())[0],
    Object.values(b.storage.dump())[0],
  );
});

test("right PIN opens, wrong PIN does not", async () => {
  const env = make();
  await setPin("4821", env);
  assert.equal(await checkPin("4821", env), "ok");
  assert.equal(await checkPin("4822", env), "wrong");
});

test("with no PIN set, nothing opens", async () => {
  assert.equal(await checkPin("1234", make()), "wrong");
});

test("5 wrong tries lock for 15 minutes, even the right PIN, then it opens again", async () => {
  const env = make();
  const t0 = 1_000_000;
  await setPin("4821", env);
  for (let i = 1; i < MAX_TRIES; i += 1)
    assert.equal(await checkPin("0000", { ...env, now: t0 }), "wrong");
  assert.equal(await checkPin("0000", { ...env, now: t0 }), "locked");
  assert.equal(isLocked(env.storage, t0 + 1000), true);
  assert.equal(lockedUntil(env.storage, t0 + 1000), t0 + LOCK_MS);
  assert.equal(await checkPin("4821", { ...env, now: t0 + 60_000 }), "locked");
  assert.equal(await checkPin("4821", { ...env, now: t0 + LOCK_MS + 1 }), "ok");
  assert.equal(isLocked(env.storage, t0 + LOCK_MS + 1), false);
});

test("a refresh cannot reset the count or the lockout (everything lives in storage)", async () => {
  const env = make();
  await setPin("4821", env);
  for (let i = 0; i < 4; i += 1) await checkPin("0000", env); // 4 wrong, then "refresh": new calls, same storage
  assert.equal(await checkPin("0000", env), "locked");
  assert.ok(lockedUntil(env.storage) > Date.now());
});

test("a right PIN resets the wrong-try count", async () => {
  const env = make();
  await setPin("4821", env);
  for (let i = 0; i < 4; i += 1) await checkPin("0000", env);
  assert.equal(await checkPin("4821", env), "ok");
  for (let i = 0; i < 4; i += 1)
    assert.equal(await checkPin("0000", env), "wrong");
  assert.equal(isLocked(env.storage), false);
});

test("Delete everything removes the PIN, so first-use setup comes back", async () => {
  const env = make();
  await setPin("4821", env);
  await wipeEverything({ localStorage: env.storage });
  assert.equal(hasPin(env.storage), false);
});

test("a damaged record counts as no PIN and does not crash", () => {
  const storage = fakeStorage();
  storage.setItem("wx.p", "{not json");
  assert.equal(hasPin(storage), false);
  storage.setItem("wx.p", JSON.stringify({ s: 1 }));
  assert.equal(hasPin(storage), false);
});

test("if storage fails, setPin says false instead of throwing", async () => {
  const storage = {
    getItem: () => null,
    setItem: () => {
      throw new Error("full");
    },
  };
  assert.equal(await setPin("4821", { storage, crypto: webcrypto }), false);
});

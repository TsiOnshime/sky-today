import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CONSENT_CHOICES, nextAfterConsent } from "./consent.js";

test('there are four separate choices, no single "agree to all"', () => {
  assert.deepEqual(CONSENT_CHOICES, ["summary", "ai", "contact", "callback"]);
});

test("everything off still leads to the directory", () => {
  const off = { summary: false, ai: false, contact: false, callback: false };
  assert.equal(nextAfterConsent(off), "directory");
});

test("only the summary choice opens the summary builder", () => {
  assert.equal(nextAfterConsent({ summary: true }), "build");
  assert.equal(
    nextAfterConsent({
      summary: false,
      ai: true,
      contact: true,
      callback: true,
    }),
    "directory",
  );
});

test("missing consent object is treated as refused", () => {
  assert.equal(nextAfterConsent(undefined), "directory");
});

const raw = readFileSync(
  new URL("../data/locales/en.json", import.meta.url),
  "utf8",
);

test("en.json has no duplicate keys", () => {
  const keys = [...raw.matchAll(/^\s*"([^"]+)"\s*:/gm)].map((m) => m[1]);
  assert.equal(keys.length, new Set(keys).size);
});

test("every consent choice has a title and a description", () => {
  const en = JSON.parse(raw);
  for (const choice of CONSENT_CHOICES) {
    assert.ok(en[`consent.${choice}.title`], `${choice} title`);
    assert.ok(en[`consent.${choice}`], `${choice} description`);
  }
});

import { test } from "node:test";
import assert from "node:assert/strict";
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

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { initialSummary, optionKey, summaryRows } from "./summary.js";

const en = JSON.parse(
  readFileSync(new URL("../data/locales/en.json", import.meta.url), "utf8"),
);
const tr = (k) => en[k] ?? `MISSING:${k}`;

// The shape the triage screen really writes to session.triage.
const fromTriage = {
  safe: true,
  needs: ["medical", "not_sure"],
  happened: ["harmful_practices", "online"],
  region: "amhara",
  age: "18plus",
};

test('triage age "18plus" becomes the summary age "adult"', () => {
  assert.equal(
    initialSummary({ language: "en", triage: fromTriage }).age,
    "adult",
  );
  assert.equal(
    initialSummary({
      language: "en",
      triage: { ...fromTriage, age: "under18" },
    }).age,
    "under18",
  );
  assert.equal(
    initialSummary({
      language: "en",
      triage: { ...fromTriage, age: "something else" },
    }).age,
    "",
  );
});

test("what happened is read from triage.happened, and harmful_practices is mapped", () => {
  const form = initialSummary({ language: "en", triage: fromTriage });
  assert.deepEqual(form.happened, ["harmful_practice", "online"]);
});

test('the older "forms" key still works, and missing lists do not crash', () => {
  assert.deepEqual(
    initialSummary({
      language: "en",
      triage: { forms: ["physical"], needs: [] },
    }).happened,
    ["physical"],
  );
  assert.doesNotThrow(() => initialSummary({ language: "en", triage: {} }));
  assert.doesNotThrow(() => initialSummary({ language: "en" }));
});

test("no row on the card ever shows a raw translation key", () => {
  const form = initialSummary({ language: "en", triage: fromTriage });
  const rows = summaryRows(
    { ...form, when: "week", risk: ["me"], time: "morning", way: "call" },
    tr,
    { en: "English" },
  );
  for (const r of rows) {
    assert.ok(
      !/^MISSING:|triage\.|summary\./.test(r.value),
      `${r.label}: ${r.value}`,
    );
    assert.ok(!/^MISSING:/.test(r.label), r.label);
  }
});

test("every option the summary can show has an English string", () => {
  for (const [field, fn] of Object.entries(optionKey)) {
    const ids = {
      happened: [
        "physical",
        "sexual",
        "emotional",
        "economic",
        "harmful_practice",
        "trafficking",
        "online",
      ],
      when: ["today", "week", "earlier"],
      risk: ["me", "children", "other"],
      needs: ["medical", "legal", "safe_place", "talk"],
      time: ["none", "morning", "afternoon", "evening"],
      way: ["call", "text", "inperson"],
      age: ["under18", "adult"],
    }[field];
    for (const id of ids) assert.ok(en[fn(id)], `missing ${fn(id)}`);
  }
});

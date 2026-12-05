import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { normalizeRegions } from "./regionList.js";
import { initialSummary, summaryRows } from "./summary.js";

const data = JSON.parse(
  readFileSync(new URL("../data/regions.json", import.meta.url), "utf8"),
);
const regionList = normalizeRegions(data);

test("regions.json becomes a plain list of { id, name }", () => {
  assert.ok(regionList.length > 0);
  for (const r of regionList) {
    assert.equal(typeof r.id, "string");
    assert.equal(typeof r.name, "string");
  }
  assert.deepEqual(normalizeRegions(["A", "B"]), [
    { id: "A", name: "A" },
    { id: "B", name: "B" },
  ]);
  assert.deepEqual(normalizeRegions(undefined), []);
});

test("the card shows a region name, not its id", () => {
  const session = {
    language: "en",
    triage: { forms: [], needs: [], region: "oromia", age: null },
  };
  const form = initialSummary(session);
  assert.equal(form.region, "oromia");
  const name = (id) => regionList.find((r) => r.id === id)?.name ?? id;
  const rows = summaryRows(form, (k) => k, { en: "English" }, name);
  assert.ok(rows.some((r) => r.value === "Oromia"));
  assert.ok(!rows.some((r) => r.value === "oromia"));
});

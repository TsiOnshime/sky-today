// Pure helpers for the prepared summary. Nothing here stores or sends anything.
export const OPTIONS = {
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
};

// Triage and the summary name a few things differently. Map triage's words to the summary's.
const HAPPENED_ALIAS = { harmful_practices: "harmful_practice" };
const AGE_ALIAS = { "18plus": "adult" };
const asList = (v) => (Array.isArray(v) ? v : []);

export function initialSummary(session) {
  const { triage = {}, language } = session;
  // Triage stores what happened under `happened`; older sessions used `forms`. Accept both.
  const happened = [...asList(triage.happened), ...asList(triage.forms)].map(
    (v) => HAPPENED_ALIAS[v] ?? v,
  );
  const age = AGE_ALIAS[triage.age] ?? triage.age;
  return {
    happened: OPTIONS.happened.filter((v) => happened.includes(v)),
    when: "",
    risk: [],
    needs: OPTIONS.needs.filter((v) => asList(triage.needs).includes(v)),
    region: triage.region ?? "",
    time: "",
    way: "",
    language,
    age: OPTIONS.age.includes(age) ? age : "",
  };
}

export const optionKey = {
  happened: (v) => `triage.${v}`,
  when: (v) => `summary.when.${v}`,
  risk: (v) => `summary.risk.${v}`,
  needs: (v) => `triage.${v}`,
  time: (v) => `summary.time.${v}`,
  way: (v) => `summary.way.${v}`,
  age: (v) => `triage.${v}`,
};

// The card and the QR code are both built from these lines, so they always match.
// Anything she left blank is left out.
export function summaryRows(form, tr, languageNames, regionName = (id) => id) {
  const label = (field, v) => tr(optionKey[field](v));
  const list = (field) => form[field].map((v) => label(field, v)).join(", ");
  const one = (field) => (form[field] ? label(field, form[field]) : "");
  const way = form.time && form.time !== "none" ? one("way") : "";
  return [
    ["happened", list("happened")],
    ["when", one("when")],
    ["risk", list("risk")],
    ["needs", list("needs")],
    ["region", form.region ? regionName(form.region) : ""],
    ["time", [one("time"), way].filter(Boolean).join(", ")],
    ["language", languageNames[form.language] ?? ""],
    ["age", one("age")],
  ]
    .filter(([, value]) => value)
    .map(([field, value]) => ({ label: tr(`summary.field.${field}`), value }));
}

export const summaryLines = (form, tr, languageNames, regionName) =>
  summaryRows(form, tr, languageNames, regionName).map(
    (r) => `${r.label}: ${r.value}`,
  );
export const summaryText = (title, lines) => [title, ...lines].join("\n");

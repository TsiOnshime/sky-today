// regions.json is { version, regions: [{ id, name, nearest }] }. A plain array of names also works.
// Pure on purpose (no JSON import) so it can be tested with `node --test`.
export const normalizeRegions = (data) =>
  (Array.isArray(data) ? data : (data?.regions ?? [])).map((r) =>
    typeof r === "string"
      ? { id: r, name: r }
      : { id: r.id, name: r.name ?? r.id },
  );

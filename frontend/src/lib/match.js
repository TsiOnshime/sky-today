// Owners: Venusia (rules) and Tsion (directory). Contract: docs/CONTRACTS.md.
// Must stay deterministic. No AI here.
export function matchServices(triage, directory, rules) {
  return { services: [], hotlineIds: rules.alwaysShow, outOfRegion: false };
}

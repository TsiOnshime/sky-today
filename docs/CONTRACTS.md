# Shared contracts (agree on these before coding)

## Architecture decision
The spec suggests static files; the team chose React + Django + Postgres + Gemini. To keep
offline use and zero stored user data:
- The app imports `frontend/src/data/*.json` directly. Core screens never need the server.
- Postgres holds only public directory data, seeded from `directory.json` (the source of truth).
- Django adds one optional feature: the AI guide. If it is down, everything else works.

## Session (memory only): `app/session.jsx`
- needs: medical | legal | safe_place | talk | not_sure
- forms: physical | sexual | emotional | economic | harmful_practice | trafficking | online
- age: under18 | adult | null
- screens: decoy, language, triage, danger, ai, directory, summary, rights, contact, ussd, closing

## matchServices(triage, directory, rules)
Returns `{ services: Service[] (2-3), hotlineIds: string[], outOfRegion: boolean }`.

## Directory entry
id, name, type (health | legal | psychosocial | protection | hotline), services[], region, address,
hours {open, close} ("HH:MM", empty if unknown), cost (free | paid | unknown), languages[],
accessibility, phone, verified_date (YYYY-MM-DD or null), verified_by, synthetic

## POST /api/assist/
Request: `{ "text": "<max 500 chars, synthetic>" }`
Response: `{ "danger": bool, "needs": [], "forms": [], "urgency": "low|medium|high", "fallback": bool }`
`danger: true` (keyword rules or the model flag) -> go to the danger screen; needs and forms are empty. `fallback: true` -> return to the menus.
Errors, timeouts, 429 or offline are treated as fallback. The client runs its own
keyword danger check too, so it still works offline.

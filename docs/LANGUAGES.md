# Languages and audio

1. `python3 scripts/translations.py export`, then open `docs/translations.csv` in Google Sheets.
2. Native speakers fill `am`, `om`, `ti` and put their name in the matching `_reviewer` column.
3. Download as CSV over the same file, then `python3 scripts/translations.py import`.

Only reviewed text is imported. `om` and `ti` stay "coming soon" until every key starting with
language., safety., triage., danger., consent., help. or audio. is done.

## Audio
Record the reviewed text as `frontend/public/audio/<am|om|ti>/<key>.mp3`
(for example `am/triage.q1.mp3`). Keep clips small (mono, 64 kbps).
Use: `<AudioButton k="triage.q1" />`

## Other owners
Add your English strings to `data/locales/en.json`, use `t()`, then ask for an export.

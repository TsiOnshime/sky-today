# [language] Language selector, locale files and audio button

**Owner:** Venusia  
**Priority:** M (M must, S should)  
**Sprint block:** A  
**Requirements:** FR-LANG-01 to 05  
**Depends on:** None  
**Files:** `features/language/, lib/i18n.js, data/locales/, components/AudioButton.jsx, public/audio/`

## Goal
She chooses her language first, and can hear the text.

## Tasks
- [ ] Three large buttons in their own script: Amharic, Afaan Oromoo, Tigrinya
- [ ] Put all user-facing strings in locale files; use t()
- [ ] Complete Amharic; om and ti cover danger, triage, helplines and consent, reviewed by native speakers; otherwise show 'coming soon'
- [ ] AudioButton component playing recorded clips from public/audio/<lang>/<key>.mp3
- [ ] Log missing keys in dev only
- [ ] Language switch available any time without losing answers
- [ ] Collect strings and audio needs from the other four owners

## Done when
- [ ] No hard-coded user-facing text
- [ ] Amharic audio plays offline
- [ ] No unreviewed machine translation ships

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.

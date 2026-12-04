# [decoy] Build the decoy weather app

**Owner:** Beamlak  
**Priority:** M (M must, S should)  
**Sprint block:** A  
**Requirements:** FR-DEC-01, 02, 08, 09  
**Depends on:** None  
**Files:** `frontend/src/features/decoy/, vite.config.js, index.html`

## Goal
On opening, anyone sees an ordinary, working weather app.

## Tasks
- [ ] Today screen: city, temperature, condition, hourly row (bundled synthetic data)
- [ ] Second tab: 7-day forecast (FR-DEC-08)
- [ ] Label the data SYNTHETIC in a small, neutral way
- [ ] Neutral logo and PWA icons (192 and 512 px), added to the manifest
- [ ] Check title, manifest, meta tags, file names and URLs for GBV words
- [ ] Never request notification, location or microphone permission; no sound or vibration

## Done when
- [ ] An outsider calls it a weather app
- [ ] Both tabs work
- [ ] A text search of the title, manifest, file names and URLs finds no flagged words

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.

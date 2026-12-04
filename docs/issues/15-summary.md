# [summary] Prepared summary card and QR code (core of the pitch)

**Owner:** Anansi  
**Priority:** M (M must, S should)  
**Sprint block:** C  
**Requirements:** FR-SUM-02 to 07; FR-SAF-08  
**Depends on:** Consent; triage  
**Files:** `features/summary/`

## Goal
She can show her situation once instead of retelling it.

## Tasks
- [ ] Menus only: what happened, when, who is at risk, help needed, region, safe time and way to contact, language. No text field
- [ ] Prefill from session.triage
- [ ] Optional age range; display name only if it can be done without typing
- [ ] Screenshot warning BEFORE the summary appears
- [ ] Large-type card labeled SYNTHETIC
- [ ] QR generated locally with the qrcode package, encoding exactly the card text; test Ge'ez script on a real scanner
- [ ] Call 7711 and Call chosen centre buttons with call warning, visible at 360 px
- [ ] Wipe on leaving, Quick Exit and timeout

## Done when
- [ ] Scanner reads the exact text offline
- [ ] Back never shows an old summary
- [ ] No network request

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.

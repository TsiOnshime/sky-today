# All issues

## 1. [setup] Set up the private repo and everyone's local environment

**Owner:** Beamlak  
**Priority:** M (M must, S should)  
**Sprint block:** Before sprint  
**Requirements:** -  
**Depends on:** None  
**Files:** `README.md, .env.example, docker-compose.yml`

## Goal
All five can run frontend, backend and database before the sprint starts.

## Tasks
- [ ] Create a PRIVATE GitHub repo with a neutral name; add all five members
- [ ] Everyone turns on MFA for GitHub and email
- [ ] Protect `main`: changes through pull requests
- [ ] Each member follows the README and runs both servers
- [ ] Commit the first migration and `package-lock.json`
- [ ] Run `npm audit` and note any high findings
- [ ] Read docs/CONTRACTS.md together and agree or change it

## Done when
- [ ] All five see the placeholder screens locally
- [ ] CI is green on main
- [ ] `git status` never shows `.env`

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 2. [decoy] Build the decoy weather app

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


## 3. [decoy] Hidden gesture and PIN lock

**Owner:** Beamlak  
**Priority:** M (M must, S should)  
**Sprint block:** A  
**Requirements:** FR-DEC-03, 04, 05  
**Depends on:** Decoy weather app  
**Files:** `features/decoy/, lib/pin.js`

## Goal
Only she can get from the weather app into the real tool.

## Tasks
- [ ] 3-second press on the logo opens the PIN pad within 1 s; other taps do nothing visible
- [ ] First use: set a 4-6 digit PIN and confirm it
- [ ] Store only a random salt and PBKDF2 hash (Web Crypto). This and the lockout timestamp are the only things saved
- [ ] Wrong PIN looks like nothing happened
- [ ] 5 wrong tries: 15 minute lockout that survives refresh, showing only the decoy
- [ ] Correct PIN calls go('language')
- [ ] Note: Web Crypto needs HTTPS or localhost, so test phones against an HTTPS deployment

## Done when
- [ ] Storage inspector shows no plain PIN
- [ ] No URL reaches a real screen
- [ ] Lockout still applies after refresh

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 4. [safety] Safety bar: Quick Exit, Lock, Delete everything, auto-lock

**Owner:** Beamlak  
**Priority:** M (M must, S should)  
**Sprint block:** A  
**Requirements:** FR-SAF-01 to 05, 10; FR-DEC-06; FR-CON-04  
**Depends on:** None  
**Files:** `features/safety/`

## Goal
She can leave or erase everything instantly from any real screen.

## Tasks
- [ ] Fixed bar on every real screen with the line 'Nothing is saved on your phone'
- [ ] Quick Exit (same corner, 48 px+): reset session, show decoy, use history.replaceState; under 300 ms
- [ ] Lock: return to decoy and clear session
- [ ] Delete everything / Stop and erase: one confirmation, then clear localStorage, sessionStorage, IndexedDB and user caches, remove PIN. Keep static offline assets
- [ ] Second exit trigger: Esc twice or double-tap on screen edge
- [ ] Long-press Quick Exit 3 s: wipe with no confirmation
- [ ] Auto-lock after 2 minutes idle
- [ ] Make sure unmounting clears QR and AI text

## Done when
- [ ] Back after Quick Exit shows no real screen
- [ ] After wipe, first-use PIN setup appears
- [ ] Works at 320 px width

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 5. [offline] Offline PWA, HTTPS deployment and security headers

**Owner:** Beamlak  
**Priority:** M (M must, S should)  
**Sprint block:** A  
**Requirements:** FR-DEC-07; FR-SAF-06; FR-OPS-01; NFR  
**Depends on:** None  
**Files:** `vite.config.js, deployment config`

## Goal
The core app works in airplane mode and makes no third-party requests.

## Tasks
- [ ] Confirm the service worker precaches app, data and audio
- [ ] Never cache /api/assist/
- [ ] Deploy over HTTPS
- [ ] Add Content-Security-Policy (self only) and Referrer-Policy: no-referrer
- [ ] Set DJANGO_DEBUG=0; turn off or limit host access logs (7 days max)
- [ ] Test on a real low-end Android and throttled 3G

## Done when
- [ ] Airplane mode: all screens except AI work
- [ ] Network log shows only our own origin
- [ ] App shell under 1 MB

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 6. [language] Language selector, locale files and audio button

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


## 7. [menu] Triage menus and danger screen

**Owner:** Venusia  
**Priority:** M (M must, S should)  
**Sprint block:** B  
**Requirements:** FR-TRI-01 to 06; FR-SAF-07  
**Depends on:** Language selector  
**Files:** `features/triage/`

## Goal
A few gentle menu questions, with help first if she is unsafe.

## Tasks
- [ ] Opening line: 'You are in control...' (Appendix A)
- [ ] Q1 safe now: Yes / No / Skip. No goes straight to the danger screen
- [ ] Danger screen: 991 and 7711 tap-to-call with call-history warning, then offer to continue or talk to a person
- [ ] Q2 needs, multi-select, including 'not sure'
- [ ] Q3 what happened, optional multi-select, all seven forms
- [ ] Q4 region from regions.json; no GPS, no typing
- [ ] Optional age: under 18 / 18 or over / Skip
- [ ] Every question has Skip, Back and Talk to a person
- [ ] Optional entry to the AI guide, clearly secondary
- [ ] Save answers only in session.triage

## Done when
- [ ] 'No' shows both numbers in under 1 s
- [ ] All controls on all questions
- [ ] Nothing appears in storage

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 8. [menu] Rule table and deterministic matching

**Owner:** Venusia  
**Priority:** M (M must, S should)  
**Sprint block:** B  
**Requirements:** FR-TRI-03, 05, 07, 08  
**Depends on:** Directory data  
**Files:** `lib/match.js, data/rules.json, data/regions.json`

## Goal
The same answers always give the same 2-3 services plus the helpline.

## Tasks
- [ ] Implement matchServices() per docs/CONTRACTS.md
- [ ] Map need x situation x region to service types
- [ ] Trafficking adds 8797; online abuse flags the online-safety card
- [ ] Under 18: child-protection services first, with a gentle note (agree a services tag with Tsion)
- [ ] No match in region: nearest region plus national lines, and say so
- [ ] Agree demo regions with Tsion
- [ ] Write tests with node --test

## Done when
- [ ] Never returns an empty result
- [ ] Same input gives same output
- [ ] Under-18 changes ordering

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 9. [rights] Know your rights cards and closing screen

**Owner:** Venusia  
**Priority:** M (M must, S should)  
**Sprint block:** C  
**Requirements:** FR-RTS-01 to 04  
**Depends on:** Language selector  
**Files:** `features/rights/, features/closing/, data/rights.json`

## Goal
Plain-language information with audio, and a kind ending.

## Tasks
- [ ] 5-8 cards: what counts as GBV, legal protections, one-stop centre, what to bring, free legal aid
- [ ] Each card shows its source and 'information, not legal advice'
- [ ] Audio plus 'talk to legal aid' call link (EWLA) with call warning
- [ ] Online-safety card shown only on the online-abuse path
- [ ] Closing screen: 'You are not alone', helplines, Quick Exit
- [ ] Get a legal or domain reviewer

## Done when
- [ ] Note on every card
- [ ] Reviewer named in the PR
- [ ] Works offline

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 10. [directory] Call and verify the national numbers

**Owner:** Tsion  
**Priority:** M (M must, S should)  
**Sprint block:** Before sprint  
**Requirements:** FR-DIR-06  
**Depends on:** None  
**Files:** `data/directory.json`

## Goal
No wrong number ever reaches a survivor.

## Tasks
- [ ] Call 991 only as the organizers advise; do not tie up the emergency line (ask them how to confirm it)
- [ ] Settle whether 7711 is the national GBV helpline or EWLA
- [ ] Confirm EWLA +251 11 550 8394
- [ ] Confirm what 8844, 9043 and 8797 are
- [ ] Record verified_date and verified_by only for numbers actually confirmed
- [ ] Remove or clearly mark anything unconfirmed

## Done when
- [ ] Every verified date matches a real check
- [ ] 7711 question is answered in the PR

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 11. [directory] Directory data, validation and Django API

**Owner:** Tsion  
**Priority:** M (M must, S should)  
**Sprint block:** B  
**Requirements:** FR-DIR-01, 02, 05; FR-OPS-03, 04  
**Depends on:** None  
**Files:** `data/directory.json, backend/directory/, scripts/check_repo.py`

## Goal
One versioned directory file, validated, and mirrored in Postgres.

## Tasks
- [ ] Fill synthetic entries: four types, at least two regions, services, accessibility
- [ ] Keep every non-hotline labeled SYNTHETIC with phone 0900000000
- [ ] Extend check_repo.py to fail on a missing field or bad type
- [ ] Run makemigrations, migrate, seed_directory
- [ ] Check GET /api/services/ returns the entries
- [ ] Add a test for seeding

## Done when
- [ ] CI fails if a field is missing
- [ ] Seeding twice creates no duplicates

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 12. [directory] Directory screen and service cards

**Owner:** Tsion  
**Priority:** M (M must, S should)  
**Sprint block:** B  
**Requirements:** FR-DIR-03, 04, 07, 08, 09; FR-SAF-07, 09; FR-HLP-01  
**Depends on:** Directory data; matching  
**Files:** `features/directory/, lib/freshness.js`

## Goal
She sees matching services she can call, with honest verification status.

## Tasks
- [ ] Show matchServices() results plus hotlines, imported from bundled JSON
- [ ] Card: name, type, address, hours, cost, languages, accessibility, SYNTHETIC badge
- [ ] Verified badge with date; null or older than 90 days shows 'Confirm by phone before you travel'
- [ ] Call button (tel:) with call-history warning
- [ ] Directions link with map-history warning; address also as text
- [ ] Open-now indicator and type filter (handle unknown hours)
- [ ] 'I am helping someone else' toggle changes wording only (cut first)
- [ ] Selecting a service sets selectedServiceId; link to summary and rights

## Done when
- [ ] A 100-day-old test entry shows the notice
- [ ] Works in airplane mode
- [ ] No location permission

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 13. [ussd] USSD simulator

**Owner:** Tsion  
**Priority:** S (M must, S should)  
**Sprint block:** D  
**Requirements:** FR-USSD-01 to 03  
**Depends on:** Matching; directory  
**Files:** `features/ussd/`

## Goal
Show the same help on a basic phone with no app and no data.

## Tasks
- [ ] Phone mock-up with keypad and placeholder code *000#, labeled SIMULATION
- [ ] Follow the Appendix C menu tree, including 9 emergency and 0 exit
- [ ] Reuse rules.json, directory.json and matchServices()
- [ ] Every screen 160 characters or fewer, with an automated test in all languages
- [ ] Handle invalid input; store nothing

## Done when
- [ ] All paths reach a result or emergency numbers
- [ ] Length test passes

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 14. [consent] Consent screen and privacy notice

**Owner:** Anansi  
**Priority:** M (M must, S should)  
**Sprint block:** C  
**Requirements:** FR-CON-01 to 06; FR-SUM-01  
**Depends on:** None  
**Files:** `features/summary/, components/Consent.jsx`

## Goal
Specific, reversible consent that is safe to refuse.

## Tasks
- [ ] Separate toggles, all off: summary, AI helper, trusted contact, call me back
- [ ] Wording from Appendix B, two short sentences max, with audio
- [ ] Always show the refusal note
- [ ] Export a reusable Consent control so Meron can gate the AI
- [ ] One-page privacy notice matching the data inventory (spec section 10)
- [ ] Call-me-back: do not collect a number in the demo unless the team agrees; label it roadmap
- [ ] Team decision: the notes mention 'keep my summary' and 'share with a service', but spec v3 stores and sends nothing

## Done when
- [ ] Refuse all and still reach directory, helplines and rights
- [ ] Each choice is independent

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 15. [summary] Prepared summary card and QR code (core of the pitch)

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


## 16. [contact] Trusted contact alert (mocked)

**Owner:** Anansi  
**Priority:** S (M must, S should)  
**Sprint block:** D  
**Requirements:** FR-TC-01 to 04  
**Depends on:** Consent  
**Files:** `features/trusted-contact/, data/contacts.json`

## Goal
Show how she could quietly ask someone to reach out.

## Tasks
- [ ] Hidden unless contact consent is on
- [ ] Pick a SYNTHETIC sample contact; no number input
- [ ] Three neutral templates from Appendix D; no free text
- [ ] Simulated SMS preview labeled DEMO, no delivery receipt
- [ ] Send makes no network request and opens no sms: link
- [ ] Write the production design (server-side send, encrypted contact) for the architecture slide

## Done when
- [ ] Network log is empty on send
- [ ] Nothing saved to the phone

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 17. [ai] Danger check in every language, client and server

**Owner:** Meron  
**Priority:** M (M must, S should)  
**Sprint block:** D  
**Requirements:** FR-AI-02, 08  
**Depends on:** None  
**Files:** `backend/assist/danger.py, lib/danger.js, data/danger.json`

## Goal
Danger is caught before any model call, even offline.

## Tasks
- [ ] Move keyword lists to one JSON file used by both sides
- [ ] Native speakers write am, om, ti lists (not translated from English)
- [ ] Categories: physical threat, weapon, locked in, child at risk, recent sexual assault, wanting to die or self-harm
- [ ] Positive result: danger screen, 991 and 7711, offer a person
- [ ] 30 danger and 30 non-danger synthetic phrases per language; record results including failures

## Done when
- [ ] Target 95% detection; report the real figure
- [ ] Works with the backend off

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 18. [ai] Gemini classification endpoint with guardrails

**Owner:** Meron  
**Priority:** M (M must, S should)  
**Sprint block:** D  
**Requirements:** FR-AI-03 to 06; FR-OPS-01, 02  
**Depends on:** Danger check  
**Files:** `backend/assist/`

## Goal
The model only classifies; it never writes anything she sees.

## Tasks
- [ ] Check the keyword rules, then call Gemini (key and model from env), including a model danger flag
- [ ] Update schema.py and CONTRACTS.md for that flag
- [ ] Request JSON output; always pass it through validate()
- [ ] Timeout about 8 s; any error returns FALLBACK
- [ ] System prompt treats input as data; model gets no tools and no database access
- [ ] No logging of request bodies or model output; check error pages and host settings
- [ ] Keep rate limit; log only an event name when it is hit
- [ ] Test 10 prompt-injection attempts
- [ ] Strip phone numbers before sending; document that real use needs names and places removed or a self-hosted model
- [ ] Record the vendor's answers: retention, training, processing country

## Done when
- [ ] Fuzzed output never reaches the screen
- [ ] 10 injections change nothing
- [ ] Tests pass without a key

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 19. [ai] AI guide screen

**Owner:** Meron  
**Priority:** S (M must, S should)  
**Sprint block:** D  
**Requirements:** FR-AI-01, 07, 09  
**Depends on:** Endpoint; consent  
**Files:** `features/ai-guide/`

## Goal
An optional, honest free-text helper that falls back to menus.

## Tasks
- [ ] Require AI consent first
- [ ] Show 'I am an AI. I cannot give legal or medical advice' before the box
- [ ] Mark SYNTHETIC input only
- [ ] Talk to a person visible without scrolling
- [ ] Run client danger check, then POST
- [ ] Map valid result into session.triage and go to directory
- [ ] Low confidence, offline or error: say so and return to menus
- [ ] Disable autocomplete and spellcheck on the box; clear text after sending
- [ ] Voice input is out unless time remains (browser speech services send audio to third parties)

## Done when
- [ ] Typed text never appears in storage or URL
- [ ] Only vetted services are shown

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 20. [team] Integration, Do No Harm test and accessibility pass (whole team)

**Owner:** Beamlak  
**Priority:** M (M must, S should)  
**Sprint block:** E  
**Requirements:** Spec section 16; FR-LANG-06, 07  
**Depends on:** None  
**Files:** `docs/`

## Goal
The full flow works and passes the six safety questions.

## Tasks
- [ ] Fresh install, full flow, Quick Exit; inspect history, recents, storage
- [ ] Field-by-field review against data inventory
- [ ] Network and log review
- [ ] Danger and injection tests
- [ ] Low-end Android, 3G, airplane mode, audio
- [ ] Time delete-everything and emergency wipe
- [ ] 200% text, contrast, screen-reader labels
- [ ] Secret scan and npm audit

## Done when
- [ ] All six answers written down with pass or fail

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


## 21. [pitch] Pitch deck, architecture slide and demo video (whole team)

**Owner:** Anansi  
**Priority:** M (M must, S should)  
**Sprint block:** E  
**Requirements:** Spec sections 13-15  
**Depends on:** None  
**Files:** `docs/`

## Goal
A five-minute story ready before the 16:15 freeze.

## Tasks
- [ ] Follow the demo script (spec section 13)
- [ ] Threat model slide
- [ ] Before-and-after slide
- [ ] Six Do No Harm answers
- [ ] Roadmap and architecture slide (include why Django and Postgres hold no user data)
- [ ] Verify research figures against primary papers or drop them
- [ ] Record backup video; rehearse; submit by 16:30

## Done when
- [ ] Video and deck ready at 16:15

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.


# [decoy] Hidden gesture and PIN lock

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

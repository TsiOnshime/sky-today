# [safety] Safety bar: Quick Exit, Lock, Delete everything, auto-lock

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

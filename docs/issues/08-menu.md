# [menu] Rule table and deterministic matching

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

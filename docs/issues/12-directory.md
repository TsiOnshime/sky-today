# [directory] Directory screen and service cards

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

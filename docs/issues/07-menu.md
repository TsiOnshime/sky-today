# [menu] Triage menus and danger screen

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

# [ussd] USSD simulator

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

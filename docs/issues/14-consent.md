# [consent] Consent screen and privacy notice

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

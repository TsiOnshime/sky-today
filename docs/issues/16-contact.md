# [contact] Trusted contact alert (mocked)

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

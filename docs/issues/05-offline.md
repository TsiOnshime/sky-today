# [offline] Offline PWA, HTTPS deployment and security headers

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

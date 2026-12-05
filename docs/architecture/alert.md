# Three-person alert

Status: **demo only**. It works between two tabs of one browser (`npm run dev`, then open
`/demo-friend.html`). No real person is alerted and nothing is sent over the network.

## What a real version needs
- A server that holds the alert until it is cancelled, so closing or breaking her phone does not stop it.
- A way to ring the three friends: an installed app with push notifications, or an SMS/voice gateway.
  A silenced phone may still not ring.
- The cancel code checked on the server, with rate limits.
- Consent from each friend, and encrypted storage of their numbers.
- A decision on a duress code (appears to cancel, but keeps the alert on).
- A test of what happens with no network: she must be told clearly that the alert did not go out.

# AI guide: guardrails and vendor answers

## What the server does
Keyword check, then Gemini classification, then `validate()`. Only fixed labels can leave the server.
No tools, history or database access for the model. Nothing typed is logged or stored.

## Limits
- Only emails and long numbers are stripped. Names and places are NOT removed. Real use needs
  them removed first, or a self-hosted model. The demo uses SYNTHETIC input only.
- Injection can still skew the labels (for example the urgency). It cannot add text or data.

## Host settings (check before the demo)
- `DJANGO_DEBUG=0` on any deployed server.
- Turn off request-body capture; disable or limit access logs (they hold IP addresses), 7 days max.
- No error-tracking or AI-tracing tools.

## Vendor answers: Google Gemini API
Check the current terms before presenting; the terms page read was the archived version dated 17 Oct 2025.
| Question | Unpaid quota | Paid |
|---|---|---|
| Used for training or improvement? | Yes; human reviewers may read it | No |
| Retention | Not stated in what was read | Limited period; usage policy page says 55 days for abuse monitoring |
| Processing country | May be stored or cached in any country with Google facilities | same |

The terms also require users to be 18 or older, including that the app is not likely to be
accessed by under-18s. This conflicts with serving under-18 users through the AI guide.

Sources: https://ai.google.dev/gemini-api/terms-archive/terms_10_17_25?authuser=5
and https://ai.google.dev/gemini-api/docs/usage-policies.md.txt

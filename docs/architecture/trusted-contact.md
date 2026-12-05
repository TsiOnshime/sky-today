# Trusted contact: production design (FR-TC-04)

Status: **not built**. The demo is a mock with synthetic contacts and sends nothing.

## Flow
1. She turns on "Trusted contact" (off by default; can be withdrawn at any time).
2. She picks a saved contact and one of three neutral templates. No free text.
3. The app sends only the template id and the number to our server over HTTPS.
4. The server sends the SMS through a gateway, so it is not in her phone's messaging app.
5. No delivery receipt, notification or sound on her phone.

## Data
| Item | Where | Protection | Deleted |
|---|---|---|---|
| Contact number (opt-in) | Her phone only | AES-GCM, key derived from PIN with PBKDF2 (Web Crypto) | Delete everything, or when she removes it |
| Number in transit | Server memory, then SMS gateway | HTTPS; no request-body logging | Not retained by our server |
| Server log | Host | Event name only | Within 7 days |

## Risks to settle before building
- The SMS gateway and telecom keep their own records. Check retention, and host under Proclamation 1321/2024.
- A reply or call back from the contact appears on her phone. Tell her before she sends.
- The abuser may know or control the contact. Let her review who it is each time.
- A public send endpoint can be abused to spam. Rate limit and allow fixed templates only.
- The sender name and number must not reveal this tool.
- If the abuser knows her PIN, they can open the saved contact.

// Pure helpers for the consent screen.

// Same keys as session.consent in app/session.jsx. Order = order on screen.
export const CONSENT_CHOICES = ["summary", "ai", "contact", "callback"];

// Saying no must never block the core service (FR-CON-03, FR-SUM-01).
// 'build'     -> she turned the summary on, go on to the summary builder.
// 'directory' -> she kept it off, go straight to services and helplines.
export function nextAfterConsent(consent) {
  return consent && consent.summary === true ? "build" : "directory";
}

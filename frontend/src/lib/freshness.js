const DAY = 24 * 60 * 60 * 1000;
export const MAX_AGE_DAYS = 90;

/** True when we cannot vouch for the entry: never verified, bad or future date, or too old. */
export function isStale(verifiedDate, now = new Date()) {
  if (!verifiedDate) return true;
  const then = Date.parse(`${verifiedDate}T00:00:00Z`);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (Number.isNaN(then) || then > today) return true;
  return (today - then) / DAY > MAX_AGE_DAYS;
}

const minutes = (value) => {
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
};

/** true, false, or null when hours are unknown. Uses the device's local time. Ignores weekdays. */
export function isOpen(hours, now = new Date()) {
  if (!hours?.open || !hours?.close) return null;
  const open = minutes(hours.open);
  const close = minutes(hours.close);
  const t = now.getHours() * 60 + now.getMinutes();
  return open <= close ? t >= open && t < close : t >= open || t < close;
}

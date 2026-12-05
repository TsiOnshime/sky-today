// Wording helpers shared by the trip form, the active trip and the home page.
import { dateLabel, dayOffset } from '../../lib/safeArrival.js';

/** "45 min", "2 h", "1 h 30 min" */
export function timeLeftText(tr, minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return tr('trip.in.min').replace('{n}', m);
  if (m === 0) return tr('trip.in.h').replace('{n}', h);
  return tr('trip.in.hm').replace('{h}', h).replace('{m}', m);
}

/** "Today, Saturday 5 December" / "Tomorrow, Sunday 6 December" */
export function dayText(tr, at, locale, now = Date.now()) {
  const prefix = { 0: 'trip.today', 1: 'trip.tomorrow' }[dayOffset(at, now)];
  return prefix ? `${tr(prefix)}, ${dateLabel(at, locale)}` : dateLabel(at, locale);
}
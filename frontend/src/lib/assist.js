// Decides what happens to typed text. Never log or store it.
const NEEDS = ['medical', 'legal', 'safe_place', 'talk', 'not_sure'];
const FORMS = ['physical', 'sexual', 'emotional', 'economic', 'harmful_practice', 'trafficking', 'online'];
const only = (items, allowed) => Array.isArray(items) && items.every((i) => allowed.includes(i));

/** Returns {kind: 'danger' | 'result' | 'unsure' | 'offline' | 'error', needs?, forms?} */
export async function askAssist(text, { isDanger, online, fetcher, signal }) {
  if (isDanger(text)) return { kind: 'danger' }; // on the device, before anything is sent
  if (!online) return { kind: 'offline' };
  try {
    const response = await fetcher('/api/assist/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal,
    });
    if (!response.ok) return { kind: 'error' };
    const data = await response.json();
    if (data.danger === true) return { kind: 'danger' };
    if (data.fallback !== false || !only(data.needs, NEEDS) || !only(data.forms, FORMS)) return { kind: 'unsure' };
    if (!data.needs.some((n) => n !== 'not_sure')) return { kind: 'unsure' };
    return { kind: 'result', needs: data.needs, forms: data.forms };
  } catch {
    return { kind: 'error' };
  }
}

export const aiAllowed = (age) => age !== 'under18';

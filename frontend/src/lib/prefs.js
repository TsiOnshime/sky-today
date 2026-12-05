// The one preference we keep: the language. The key name is neutral on purpose.
// "Delete everything" clears localStorage, so it removes this too.
const KEY = 'wx.l';
const CODES = ['am', 'om', 'ti'];

export function loadLanguage(storage) {
  try {
    const code = (storage ?? globalThis.localStorage).getItem(KEY);
    return CODES.includes(code) ? code : null;
  } catch {
    return null;
  }
}

export function saveLanguage(code, storage) {
  if (!CODES.includes(code)) return;
  try {
    (storage ?? globalThis.localStorage).setItem(KEY, code);
  } catch { /* private mode: she is simply asked again */ }
}

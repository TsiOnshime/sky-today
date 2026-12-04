// Pure helpers for languages.
export const LANGUAGES = [
  { code: 'am', name: 'አማርኛ' },
  { code: 'om', name: 'Afaan Oromoo' },
  { code: 'ti', name: 'ትግርኛ' },
];
export const REQUIRED_PREFIXES = ['language.', 'safety.', 'triage.', 'danger.', 'consent.', 'help.', 'audio.'];

export const requiredKeys = (english) => Object.keys(english).filter((k) => REQUIRED_PREFIXES.some((p) => k.startsWith(p)));

/** Amharic is always offered. Others only once every core string is translated. */
export const isReady = (code, table, english) => code === 'am' || requiredKeys(english).every((k) => table[k]);

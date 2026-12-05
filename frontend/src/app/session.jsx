// Memory only. Never copy this into localStorage, cookies, IndexedDB or the URL.
// The single exception is the language choice (lib/prefs.js).
import { createContext, useContext, useState } from 'react';
import { loadLanguage, saveLanguage } from '../lib/prefs.js';

export const initialSession = {
  screen: 'decoy',
  language: 'am',
  triage: { safe: null, needs: [], forms: [], region: null, age: null },
  consent: { summary: false, ai: false, contact: false, callback: false },
  selectedServiceId: null,
  contacts: [], // added by her; memory only, gone on exit, lock or timeout
};

const freshSession = () => ({ ...initialSession, language: loadLanguage() ?? initialSession.language });

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [session, setSession] = useState(freshSession);
  const update = (patch) => setSession((s) => ({ ...s, ...patch }));
  const go = (screen) => update({ screen });
  const reset = () => setSession(freshSession());
  const setLanguage = (language) => { saveLanguage(language); update({ language }); };
  return (
    <SessionContext.Provider value={{ session, update, go, reset, setLanguage }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);

// Memory only. Never copy this into localStorage, cookies, IndexedDB or the URL.
import { createContext, useContext, useState } from 'react';

export const initialSession = {
  screen: 'decoy',
  language: 'am',
  triage: { safe: null, needs: [], forms: [], region: null, age: null },
  consent: { summary: false, ai: false, contact: false, callback: false },
  selectedServiceId: null,
};

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [session, setSession] = useState(initialSession);
  const update = (patch) => setSession((s) => ({ ...s, ...patch }));
  const go = (screen) => update({ screen });
  const reset = () => setSession(initialSession);
  return (
    <SessionContext.Provider value={{ session, update, go, reset }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);

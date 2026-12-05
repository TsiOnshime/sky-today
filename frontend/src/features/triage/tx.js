import { useSession } from '../../app/session.jsx';
import { t } from '../../lib/i18n.js';
import en from './triage.en.json';

// The chosen language first; t() falls back to Amharic, then English.
export function useTx() {
  const { session } = useSession();
  return (key) => {
    const value = t(session.language, key);
    return value !== key ? value : (en[key] ?? key);
  };
}

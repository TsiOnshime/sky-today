// Changes language in place, so the current screen and answers are kept.
import { useSession } from '../../app/session.jsx';
import { languageReady, t } from '../../lib/i18n.js';
import { LANGUAGES } from '../../lib/languages.js';

export default function LanguageSwitch() {
  const { session, update } = useSession();
  return (
    <select className="language-switch" aria-label={t(session.language, 'language.title')}
      value={session.language} onChange={(e) => update({ language: e.target.value })}>
      {LANGUAGES.map(({ code, name }) => (
        <option key={code} value={code} disabled={!languageReady(code)}>{name}</option>
      ))}
    </select>
  );
}

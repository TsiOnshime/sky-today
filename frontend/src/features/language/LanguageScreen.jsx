// Owner: Venusia.
import { useSession } from '../../app/session.jsx';
import { languageReady, t } from '../../lib/i18n.js';
import { LANGUAGES } from '../../lib/languages.js';

export default function LanguageScreen() {
  const { session, go, setLanguage } = useSession();
  return (
    <main className="stack narrow">
      <h1>{t(session.language, 'language.title')}</h1>
      {LANGUAGES.map(({ code, name }) => (
        <button key={code} type="button" lang={code} disabled={!languageReady(code)}
          onClick={() => { setLanguage(code); go('home'); }}>
          {name}
          {!languageReady(code) && <span className="small"> · {t(session.language, 'language.soon')}</span>}
        </button>
      ))}
    </main>
  );
}

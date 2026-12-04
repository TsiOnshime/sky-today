// Owner: Venusia.
import { useSession } from '../../app/session.jsx';
import AudioButton from '../../components/AudioButton.jsx';
import { languageReady, t } from '../../lib/i18n.js';
import { LANGUAGES } from '../../lib/languages.js';

export default function LanguageScreen() {
  const { session, update } = useSession();
  return (
    <main className="stack narrow">
      <h1>{t(session.language, 'language.title')}</h1>
      <AudioButton k="language.title" />
      {LANGUAGES.map(({ code, name }) => (
        <button key={code} type="button" lang={code} disabled={!languageReady(code)}
          onClick={() => update({ language: code, screen: 'triage' })}>
          {name}
          {!languageReady(code) && <span className="small"> · {t(session.language, 'language.soon')}</span>}
        </button>
      ))}
    </main>
  );
}

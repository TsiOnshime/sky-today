// Owner: Beamlak. Basic version; see the safety-bar issue.
import { EyeSlash, ShieldCheck } from '@phosphor-icons/react';
import { useSession } from '../../app/session.jsx';
import { t } from '../../lib/i18n.js';
import LanguageSwitch from '../language/LanguageSwitch.jsx';

export default function SafetyBar() {
  const { session, reset } = useSession();
  return (
    <header className="safety-bar">
      <div className="safety-inner">
        <span className="safety-line"><ShieldCheck size={24} aria-hidden="true" /> {t(session.language, 'safety.line')}</span>
        <div className="row">
          <LanguageSwitch />
          <button className="quick-exit" onClick={reset}>
            <EyeSlash size={24} aria-hidden="true" /> {t(session.language, 'safety.exit')}
          </button>
        </div>
      </div>
    </header>
  );
}

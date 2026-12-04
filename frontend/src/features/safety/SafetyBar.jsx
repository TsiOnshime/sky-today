// Owner: Beamlak. Basic version; see the safety-bar issue.
import { useSession } from '../../app/session.jsx';
import { t } from '../../lib/i18n.js';

export default function SafetyBar() {
  const { session, reset } = useSession();
  return (
    <header className="safety-bar">
      <span>{t(session.language, 'safety.line')}</span>
      <button onClick={reset}>{t(session.language, 'safety.exit')}</button>
    </header>
  );
}

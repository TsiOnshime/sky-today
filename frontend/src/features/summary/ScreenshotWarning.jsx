// Shown BEFORE the summary appears (FR-SAF-08).
import { useSession } from '../../app/session.jsx';
import AudioButton from '../../components/AudioButton.jsx';
import { Banner, Button } from '../../components/ui.jsx';
import { t } from '../../lib/i18n.js';

export default function ScreenshotWarning({ onBack, onShow }) {
  const { session } = useSession();
  const tr = (key) => t(session.language, key);
  return (
    <main className="narrow stack">
      <h1>{tr('summary.warning.title')}</h1>
      <Banner tone="warning">{tr('summary.warning.body')}</Banner>
      <div><AudioButton k="summary.warning.body" /></div>
      <Banner>{tr('summary.notSent')}</Banner>
      <div className="row">
        <Button onClick={onBack}>{tr('help.back')}</Button>
        <Button variant="primary" onClick={onShow}>{tr('summary.show')}</Button>
      </div>
    </main>
  );
}

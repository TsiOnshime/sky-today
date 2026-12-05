// Shown BEFORE the summary appears (FR-SAF-08).
import { ArrowLeft, ArrowRight, ShieldCheck, Warning } from '@phosphor-icons/react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Button } from '../../components/ui.jsx';
import { t } from '../../lib/i18n.js';

export default function ScreenshotWarning({ onBack, onShow }) {
  const { session } = useSession();
  const tr = (key) => t(session.language, key);
  return (
    <main className="sk page">
      <div className="screen-head">
        <span className="small muted">{tr('summary.warning.before')}</span>
        <ScreenTools audio="summary.warning.body" />
      </div>
      <section className="warning-box">
        <Warning size={28} aria-hidden="true" />
        <div>
          <h1>{tr('summary.warning.title')}</h1>
          <p>{tr('summary.warning.body')}</p>
        </div>
      </section>
      <section className="card note-box">
        <ShieldCheck size={28} aria-hidden="true" />
        <p>{tr('summary.warning.note')}</p>
      </section>
      <div className="actions">
        <Button onClick={onBack}><ArrowLeft size={24} aria-hidden="true" /> {tr('help.back')}</Button>
        <Button variant="primary" onClick={onShow}>{tr('summary.show')} <ArrowRight size={24} aria-hidden="true" /></Button>
      </div>
    </main>
  );
}

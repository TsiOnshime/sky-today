import { useSession } from '../../app/session.jsx';
import { Badge, Banner, Button, CallButton } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import { t } from '../../lib/i18n.js';

const lines = ['line-991', 'line-7711'].map((id) => directory.find((s) => s.id === id));

export default function DangerScreen({ onContinue }) {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  return (
    <main className="stack narrow centered">
      <h1>{tr('danger.call')}</h1>
      <Banner tone="warning">{tr('danger.history')}</Banner>
      {lines.map((line) => (
        <div key={line.id} className="stack">
          {!line.verified_date && <div><Badge tone="warning">{tr('dir.notConfirmed')}</Badge></div>}
          <CallButton phone={line.phone} label={tr('dir.call')} emergency />
        </div>
      ))}
      <p>{tr('danger.continue')}</p>
      <div className="row">
        <Button onClick={onContinue ?? (() => go('home'))}>{tr('ussd.continue')}</Button>
        <Button variant="primary" onClick={() => go('directory')}>{tr('help.talk')}</Button>
      </div>
    </main>
  );
}
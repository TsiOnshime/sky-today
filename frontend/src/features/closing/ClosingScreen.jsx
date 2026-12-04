// Owner: Venusia.
import { SignOut } from '@phosphor-icons/react';
import { useSession } from '../../app/session.jsx';
import AudioButton from '../../components/AudioButton.jsx';
import { Badge, Banner, Button, CallButton } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import rules from '../../data/rules.json';
import { t } from '../../lib/i18n.js';

const helplines = rules.alwaysShow.map((id) => directory.find((s) => s.id === id));

export default function ClosingScreen() {
  const { session, reset } = useSession();
  const tr = (key) => t(session.language, key);
  return (
    <main className="stack narrow">
      <h1>{tr('closing.title')}</h1>
      <AudioButton k="closing.body" />
      <p>{tr('closing.body')}</p>
      <Banner tone="warning">{tr('danger.history')}</Banner>
      {helplines.map((h) => (
        <div key={h.id} className="card stack">
          <strong>{h.name}</strong>
          {!h.verified_date && <div><Badge tone="warning">{tr('dir.notConfirmed')}</Badge></div>}
          <CallButton phone={h.phone} label={tr('dir.call')} emergency />
        </div>
      ))}
      <Button variant="primary" onClick={reset}>
        <SignOut size={24} aria-hidden="true" /> {tr('safety.exit')}
      </Button>
    </main>
  );
}

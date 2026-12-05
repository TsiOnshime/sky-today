// Safe arrival: if she has not checked in an hour after her expected arrival, the service texts the
// people she chose. Opened from the home page. Contract: docs/safe-arrival-contract.md
import { ArrowLeft } from '@phosphor-icons/react';
import { useState } from 'react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Banner, Button } from '../../components/ui.jsx';
import { t } from '../../lib/i18n.js';
import { readTrip, storageOrNull } from '../../lib/safeArrival.js';
import ActiveTrip from './ActiveTrip.jsx';
import TripForm from './TripForm.jsx';

export default function SafeArrivalScreen() {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  // Survives Quick Exit and the idle timeout on purpose, so she can still check in afterwards.
  const [trip, setTrip] = useState(() => { const s = storageOrNull(); return s ? readTrip(s) : null; });
  const [message, setMessage] = useState(null);

  return (
    <main className="sk page stack">
      <div className="screen-head">
        <h1>{tr('trip.title')}</h1>
        <ScreenTools audio="trip.intro" />
      </div>
      <Banner>{tr('trip.notEmergency')}</Banner>
      <div role="status">{message && <Banner>{tr(message)}</Banner>}</div>
      {trip
        ? <ActiveTrip trip={trip} onChange={setTrip} onClosed={(m) => { setTrip(null); setMessage(m); }} />
        : <TripForm onStarted={(started) => { setMessage(null); setTrip(started); }} />}
      <div className="actions">
        <Button onClick={() => go('home')}><ArrowLeft size={24} aria-hidden="true" /> {tr('help.back')}</Button>
      </div>
    </main>
  );
}
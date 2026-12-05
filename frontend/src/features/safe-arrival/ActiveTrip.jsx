// Shows the trip that is on and lets her check in, add time or stop it.
// She is reminded here at the expected time, because the server has no way to reach her.
import { BellRinging, CalendarBlank, CheckCircle, Clock, XCircle } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useSession } from '../../app/session.jsx';
import { Banner, Button } from '../../components/ui.jsx';
import { t } from '../../lib/i18n.js';
import { EXTEND_MINUTES, clearTrip, clock, extendTrip, markSafe, minutesLeft, phase, saveTrip, stopTrip, storageOrNull, tripStatus } from '../../lib/safeArrival.js';
import { dayText, timeLeftText } from './timeText.js';
import './trip.css';

export default function ActiveTrip({ trip, onChange, onClosed }) {
  const { session } = useSession();
  const tr = (key) => t(session.language, key);
  const [now, setNow] = useState(Date.now());
  const [server, setServer] = useState('active'); // what the service says: active | alerted | failed
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(tick);
  }, []);

  // Ask the service where the trip stands: on opening, and when she comes back to the screen.
  useEffect(() => {
    let live = true;
    const check = async () => {
      const result = await tripStatus(trip);
      if (!live) return;
      if (result.kind === 'closed') return close('trip.closed');
      if (result.kind === 'ok') setServer(result.data.status);
    };
    const onVisible = () => { if (!document.hidden) check(); };
    check();
    document.addEventListener('visibilitychange', onVisible);
    return () => { live = false; document.removeEventListener('visibilitychange', onVisible); };
  }, [trip.id]);

  const close = (message) => {
    clearTrip(storageOrNull());
    onClosed(message);
  };

  const run = async (job) => {
    setBusy(true);
    setNotice(null);
    await job();
    setBusy(false);
  };

  const finish = (call, message) => run(async () => {
    const result = await call(trip);
    if (result.kind === 'ok' || result.kind === 'closed') return close(message);
    setNotice('trip.retry'); // stays on screen so she can try again
  });

  const addTime = () => run(async () => {
    const result = await extendTrip(trip, EXTEND_MINUTES);
    if (result.kind === 'ok') {
      saveTrip(storageOrNull(), result.trip);
      setServer(result.status);
      return onChange(result.trip);
    }
    if (result.kind === 'closed') return close('trip.closed');
    setNotice(result.kind === 'conflict' || result.kind === 'invalid' ? 'trip.error' : 'trip.retry');
  });

  const where = phase(trip, now);
  const locale = session.language;
  const headline = { failed: 'trip.failed', alerted: 'trip.alerted' }[server]
    ?? { due: 'trip.active.due', late: 'trip.late' }[where];

  return (
    <div className="stack">
      <h2>{tr('trip.active.title')}</h2>
      {headline && <div role="status"><Banner tone="warning">{tr(headline)}</Banner></div>}
      <div className="card stack">
        <div>
          <p className="small muted">{tr('trip.active.arrive')}</p>
          <p className="trip-time"><Clock size={32} aria-hidden="true" /> {clock(trip.arrive, locale)}</p>
        </div>
        <div className="detail-row">
          <CalendarBlank size={24} aria-hidden="true" />
          <p>{dayText(tr, Date.parse(trip.arrive), locale, now)}</p>
        </div>
        {server === 'active' && (
          <div className="detail-row">
            <BellRinging size={24} aria-hidden="true" />
            <p>
              {tr('trip.active.alert')} <strong>{clock(trip.alert, locale)}</strong>
              {' '}({tr('trip.in').replace('{time}', timeLeftText(tr, minutesLeft(trip.alert, now)))})
            </p>
          </div>
        )}
      </div>
      <p className="small muted">{tr('trip.active.help')}</p>
      <div role="status">{notice && <Banner tone="warning">{tr(notice)}</Banner>}</div>
      <div className="stack">
        <Button variant="primary" disabled={busy} onClick={() => finish(markSafe, 'trip.safe.done')}>
          <CheckCircle size={24} aria-hidden="true" /> {tr('trip.safe')}
        </Button>
        {server === 'active' && (
          <Button disabled={busy} onClick={addTime}><Clock size={24} aria-hidden="true" /> {tr('trip.extend')}</Button>
        )}
        {server === 'active' && (
          <Button disabled={busy} onClick={() => finish(stopTrip, 'trip.stopped')}>
            <XCircle size={24} aria-hidden="true" /> {tr('trip.cancel')}
          </Button>
        )}
      </div>
    </div>
  );
}
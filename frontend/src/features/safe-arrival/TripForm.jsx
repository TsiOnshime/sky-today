// Collects when she expects to arrive, a name and the numbers to text. Typed values live in this
// component's state only. Leaving the screen or Quick Exit forgets them.
// The time block follows the Google Calendar event details: a time list in 15 minute steps with the
// time left in brackets, the day below it, and one line for what happens if she does not check in.
import { BellRinging, CalendarBlank, Clock, Plus, ShieldCheck, X } from '@phosphor-icons/react';
import { useState } from 'react';
import { useSession } from '../../app/session.jsx';
import { Banner, Button } from '../../components/ui.jsx';
import { t } from '../../lib/i18n.js';
import {
  ALERT_AFTER_MINUTES, MAX_CONTACTS, MAX_NAME, MIN_VALID, QUICK_MINUTES, arrivalOptions, clock,
  nearestOption, readPhones, saveTrip, startTrip, stopTrip, storageOrNull, toE164, validName,
} from '../../lib/safeArrival.js';
import { dayText, timeLeftText } from './timeText.js';
import './trip.css';

const ERROR_KEY = { unavailable: 'trip.unavailable', offline: 'trip.offline', limited: 'trip.limited' };

export default function TripForm({ onStarted }) {
  const { session } = useSession();
  const locale = session.language;
  const tr = (key) => t(locale, key);
  const [options, setOptions] = useState(() => arrivalOptions());
  const [at, setAt] = useState(() => nearestOption(options, 60).at);
  const [name, setName] = useState('');
  const [rows, setRows] = useState(['']);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const phones = readPhones(rows);
  const ready = validName(name) && phones !== null;
  const setRow = (i, value) => setRows(rows.map((r, j) => (j === i ? value : r)));
  const noPhone = touched && rows.every((r) => r.trim() === '');
  const badRow = (r) => touched && r.trim() !== '' && toE164(r) === null;
  const alertAt = at + ALERT_AFTER_MINUTES * 60000;

  const start = async () => {
    setTouched(true);
    if (!ready || busy) return;
    // She may have left the form open for a while. Ask her to pick again rather than guess.
    if (Math.round((at - Date.now()) / 60000) < MIN_VALID) {
      const fresh = arrivalOptions();
      setOptions(fresh);
      setAt(nearestOption(fresh, 60).at);
      setError('trip.time.passed');
      return;
    }
    setBusy(true);
    setError(null);
    const result = await startTrip({ name, at, phones });
    if (result.kind !== 'ok') {
      setBusy(false);
      setError(ERROR_KEY[result.kind] ?? 'trip.error');
      return;
    }
    // Without the code kept on this phone she could never check in, so do not leave the trip running.
    if (!saveTrip(storageOrNull(), result.trip)) {
      await stopTrip(result.trip);
      setBusy(false);
      setError('trip.noStorage');
      return;
    }
    onStarted(result.trip);
  };

  return (
    <div className="stack">
      <p>{tr('trip.intro')}</p>

      <section className="card stack" aria-labelledby="trip-when">
        <h2 id="trip-when">{tr('trip.when')}</h2>
        <div className="detail-row">
          <Clock size={24} aria-hidden="true" />
          <label className="field">
            {tr('trip.time')}
            <select value={at} onChange={(e) => setAt(Number(e.target.value))}>
              {options.map((o) => (
                <option key={o.at} value={o.at}>{clock(new Date(o.at).toISOString(), locale)} ({timeLeftText(tr, o.minutes)})</option>
              ))}
            </select>
          </label>
        </div>
        <div className="detail-row">
          <CalendarBlank size={24} aria-hidden="true" />
          <p>{dayText(tr, at, locale)}</p>
        </div>
        <div className="detail-row">
          <BellRinging size={24} aria-hidden="true" />
          <p>
            {tr('trip.alert.if')} <strong>{clock(new Date(alertAt).toISOString(), locale)}</strong>{' '}
            ({tr('trip.alert.after')})
          </p>
        </div>
        <div>
          <p className="small muted">{tr('trip.quick')}</p>
          <div className="row">
            {QUICK_MINUTES.map((m) => (
              <Button key={m} aria-pressed={nearestOption(options, m).at === at} onClick={() => setAt(nearestOption(options, m).at)}>
                {tr(`trip.quick.${m}`)}
              </Button>
            ))}
          </div>
        </div>
        <p className="small muted">{tr('trip.clock24')}</p>
      </section>

      <label className="field">
        {tr('trip.name')}
        <input type="text" value={name} maxLength={MAX_NAME} autoComplete="off" autoCorrect="off"
          aria-invalid={touched && !validName(name)} onChange={(e) => setName(e.target.value)} />
        <span className="small muted">{touched && !validName(name) ? tr('trip.name.bad') : tr('trip.name.hint')}</span>
      </label>

      <fieldset className="choices">
        <legend>{tr('trip.contacts')}</legend>
        <div className="stack">
          <p className="small muted">{tr('trip.contacts.hint')}</p>
          {rows.map((value, i) => (
            <div className="field-row" key={i}>
              <label className="field">
                {tr('trip.phone')}
                <input type="tel" inputMode="tel" value={value} autoComplete="off" aria-invalid={badRow(value) || noPhone}
                  onChange={(e) => setRow(i, e.target.value)} />
                {badRow(value) && <span className="small">{tr('trip.phone.bad')}</span>}
                {noPhone && i === 0 && <span className="small">{tr('trip.phone.need')}</span>}
              </label>
              {rows.length > 1 && (
                <Button aria-label={tr('trip.remove')} onClick={() => setRows(rows.filter((_, j) => j !== i))}>
                  <X size={24} aria-hidden="true" />
                </Button>
              )}
            </div>
          ))}
          {rows.length < MAX_CONTACTS && (
            <div><Button onClick={() => setRows([...rows, ''])}><Plus size={24} aria-hidden="true" /> {tr('trip.add')}</Button></div>
          )}
        </div>
      </fieldset>

      <section className="card stack" aria-labelledby="trip-next">
        <h2 id="trip-next">{tr('trip.next.title')}</h2>
        <ol className="steps">
          <li>{tr('trip.next.ok')}</li>
          <li>{tr('trip.next.late').replace('{time}', clock(new Date(alertAt).toISOString(), locale))}</li>
        </ol>
      </section>

      <Banner>{tr('trip.stores')}</Banner>
      <Banner tone="warning">{tr('trip.wipe')}</Banner>
      <div role="status">{error && <Banner tone="warning">{tr(error)}</Banner>}</div>
      <div>
        <Button variant="primary" disabled={busy} aria-disabled={!ready} onClick={start}>
          <ShieldCheck size={24} aria-hidden="true" /> {tr('trip.start')}
        </Button>
      </div>
    </div>
  );
}
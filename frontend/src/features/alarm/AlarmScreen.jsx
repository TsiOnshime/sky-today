// Silent on her phone. The sound is only on the friends' side.
import { ArrowLeft, BellRinging, BellSlash } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Badge, Banner, Button, CallButton } from '../../components/ui.jsx';
import samples from '../../data/contacts.json';
import { askStatus, getAlarm, startAlarm, stopAlarm } from '../../lib/alarm.js';
import { t } from '../../lib/i18n.js';
import PinPad from '../decoy/PinPad.jsx';
import pinText from '../decoy/pinText.json';
import './alarm.css';

export default function AlarmScreen() {
  const { session, go, reset } = useSession();
  const tr = (key) => t(session.language, key);
  const tx = { ...pinText.en, ...pinText[session.language] };
  const [, setTick] = useState(0);
  const [pad, setPad] = useState(false);
  const [wrong, setWrong] = useState(0);
  const [busy, setBusy] = useState(false);
  const refresh = () => setTick((n) => n + 1);

  useEffect(() => {
    window.addEventListener('alarm-change', refresh);
    askStatus();
    return () => window.removeEventListener('alarm-change', refresh);
  }, []);

  const active = getAlarm();
  const names = active?.names ?? [...session.contacts, ...samples].slice(0, 3).map((c) => c.name);

  const submit = async (pin) => {
    setBusy(true);
    const answer = await stopAlarm(pin);
    setBusy(false);
    if (answer === 'locked') return reset(); // too many tries: back to the recipes, alert stays on
    if (answer === 'ok') setPad(false);
    else setWrong((n) => n + 1);
    refresh();
  };

  return (
    <main className="sk page">
      <div className="screen-head">
        <h1>{tr(active ? 'alarm.on' : 'alarm.title')}</h1>
        <ScreenTools />
      </div>
      <div><Badge tone="warning">{tr('alarm.demo')}</Badge></div>
      <section className="card stack" aria-live="polite">
        <h2>{tr('alarm.people')}</h2>
        <ol className="alarm-people">{names.map((n, i) => <li key={i}>{n}</li>)}</ol>
        <p className="small muted">{tr(active ? 'alarm.needPin' : 'alarm.about')}</p>
      </section>
      {active ? (
        <Button className="alarm-big" onClick={() => { setWrong(0); setPad(true); }}>
          <BellSlash size={28} aria-hidden="true" /> {tr('alarm.off')}
        </Button>
      ) : (
        <Button variant="emergency" className="alarm-big" onClick={() => { startAlarm(names); refresh(); }}>
          <BellRinging size={28} aria-hidden="true" /> {tr('alarm.send')}
        </Button>
      )}
      <Banner tone="warning">{tr('danger.history')}</Banner>
      <CallButton phone="991" label={tr('dir.call')} emergency />
      <div><Button onClick={() => go('home')}><ArrowLeft size={20} aria-hidden="true" /> {tr('help.back')}</Button></div>
      {pad && active && (
        <PinPad key={wrong} title={tx.pinEnter} hint={tr('alarm.needPin')} message={wrong ? tr('alarm.wrong') : ''}
          busy={busy} tx={tx} onSubmit={submit} onCancel={() => setPad(false)} />
      )}
    </main>
  );
}

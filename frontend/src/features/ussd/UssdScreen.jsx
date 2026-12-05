// Owner: Tsion. A simulation: nothing is dialled, sent or stored.
import { useState } from 'react';
import { useSession } from '../../app/session.jsx';
import { Badge, Button } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import regions from '../../data/regions.json';
import rules from '../../data/rules.json';
import { t } from '../../lib/i18n.js';
import { CODE, press, render, start } from '../../lib/ussd.js';
import './ussd.css';

const data = { directory, rules, regions };
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

export default function UssdScreen() {
  const { session, go } = useSession();
  const [menu, setMenu] = useState(null); // null = not dialled yet
  const [typed, setTyped] = useState('');
  const tr = (key) => t(session.language, key);

  const send = () => {
    if (menu) setMenu(press(menu, typed, data));
    else if (typed === CODE) setMenu(start());
    setTyped('');
  };

  return (
    <main className="stack narrow centered ussd">
      <h1>{tr('ussd.title')}</h1>
      <p><Badge>SIMULATION · SYNTHETIC</Badge></p>
      <p>{tr('ussd.about')}</p>
      <form className="ussd-phone stack" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <pre className="ussd-screen" aria-live="polite">{menu ? render(menu, data, t) : `${tr('ussd.dial')} ${CODE}`}</pre>
        <input aria-label={tr('ussd.input')} value={typed} maxLength={5} inputMode="none" autoComplete="off"
          onChange={(e) => setTyped(e.target.value)} />
        <div className="ussd-keys">
          {KEYS.map((k) => <Button key={k} onClick={() => setTyped((v) => (v + k).slice(0, 5))}>{k}</Button>)}
        </div>
        <div className="row">
          <button type="submit" className="btn-primary">{tr('ussd.send')}</button>
          <Button onClick={() => setTyped((v) => v.slice(0, -1))}>{tr('ussd.erase')}</Button>
        </div>
      </form>
      <p><Button onClick={() => go('closing')}>{tr('ussd.finish')}</Button></p>
    </main>
  );
}

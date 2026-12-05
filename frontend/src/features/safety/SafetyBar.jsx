// Owner: Beamlak. Shown on every real screen. Leaving unmounts that screen, which drops its
// local state (typed text, summary, QR) and stops audio and requests.
import { House, Lock, ShieldCheck, SignOut, Trash, UserPlus } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useSession } from '../../app/session.jsx';
import { t } from '../../lib/i18n.js';
import { wipeEverything } from '../../lib/wipe.js';
import LanguageSwitch from '../language/LanguageSwitch.jsx';
import './safety.css';

const IDLE_MS = 2 * 60 * 1000;
const HOLD_MS = 3000;
const EDGE_PX = 24;

export default function SafetyBar() {
  const { session, update, go, reset } = useSession();
  const [asking, setAsking] = useState(false);
  const hold = useRef(null);
  const tr = (key) => t(session.language, key);

  const leave = useCallback(() => {
    window.history.replaceState(null, '', '/');
    flushSync(reset); // the decoy is on screen before anything else happens
    window.scrollTo(0, 0);
  }, [reset]);

  const erase = useCallback(() => {
    leave();
    wipeEverything();
    update({ language: 'am' });
  }, [leave]);

  // reset is recreated on every render, so listeners read the latest one through a ref.
  const exit = useRef(leave);
  exit.current = leave;

  useEffect(() => {
    let lastEsc = 0;
    let lastTap = 0;
    let lastActive = Date.now();
    let idle;
    const out = () => exit.current();
    const expired = () => Date.now() - lastActive >= IDLE_MS;
    const arm = () => { lastActive = Date.now(); clearTimeout(idle); idle = setTimeout(out, IDLE_MS); };
    const onActivity = () => (expired() ? out() : arm());
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.repeat) return;
      if (Date.now() - lastEsc < 800) out();
      lastEsc = Date.now();
    };
    const onTap = (e) => {
      const edge = e.clientX <= EDGE_PX || e.clientX >= window.innerWidth - EDGE_PX;
      if (!edge || e.target.closest?.('button, a, input, select, textarea, label')) return;
      if (Date.now() - lastTap < 500) out();
      lastTap = Date.now();
    };
    // Timers sleep in background tabs, so check again when she comes back.
    const onVisible = () => { if (!document.hidden && expired()) out(); };
    const events = ['pointerdown', 'keydown', 'input', 'scroll', 'wheel'];
    events.forEach((n) => window.addEventListener(n, onActivity, true));
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onTap);
    window.addEventListener('pagehide', out); // so Back cannot restore a cached real screen
    document.addEventListener('visibilitychange', onVisible);
    arm();
    return () => {
      clearTimeout(idle);
      events.forEach((n) => window.removeEventListener(n, onActivity, true));
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onTap);
      window.removeEventListener('pagehide', out);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const release = () => clearTimeout(hold.current);
  useEffect(() => release, []);
  const press = () => { release(); hold.current = setTimeout(erase, HOLD_MS); };

  return (
    <header className="safety-bar">
      <div className="safety-inner">
        <span className="safety-line"><ShieldCheck size={24} aria-hidden="true" /> {tr('safety.line')}</span>
        <div className="row safety-actions">
          <button type="button" onClick={() => go('home')}><House size={20} aria-hidden="true" /> {tr('safety.home')}</button>
          <button type="button" className="safety-contact" aria-current={session.screen === 'contact' ? 'page' : undefined}
            onClick={() => go('contact')}><UserPlus size={20} aria-hidden="true" /> {tr('home.contact')}</button>
          <button type="button" onClick={leave}><Lock size={20} aria-hidden="true" /> {tr('safety.lock')}</button>
          <button type="button" onClick={() => setAsking(true)}><Trash size={20} aria-hidden="true" /> {tr('safety.delete')}</button>
          <LanguageSwitch />
          <button type="button" className="quick-exit" onClick={leave} onPointerDown={press} onPointerUp={release}
            onPointerLeave={release} onPointerCancel={release} onContextMenu={(e) => e.preventDefault()}>
            <SignOut size={20} aria-hidden="true" /> {tr('safety.exit')}
          </button>
        </div>
      </div>
      {asking && (
        <div className="safety-confirm" role="alertdialog" aria-label={tr('safety.delete')}>
          <p><strong>{tr('safety.confirm')}</strong></p>
          <p className="small">{tr('wipe.removes')}</p>
          <p className="small">{tr('wipe.keeps')}</p>
          <div className="row">
            <button type="button" className="btn-primary" onClick={erase}>{tr('safety.yes')}</button>
            <button type="button" autoFocus onClick={() => setAsking(false)}>{tr('safety.cancel')}</button>
          </div>
        </div>
      )}
    </header>
  );
}

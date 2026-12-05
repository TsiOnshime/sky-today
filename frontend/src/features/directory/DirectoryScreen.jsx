// Owner: Tsion. Reads bundled files only, so it works offline. No location, nothing stored.
import { Note, Scales, UserPlus } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Banner, Button, CallButton, Check, Badge } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import rules from '../../data/rules.json';
import { isOpen, isStale } from '../../lib/freshness.js';
import { t } from '../../lib/i18n.js';
import { matchServices } from '../../lib/match.js';
import ServiceCard from './ServiceCard.jsx';
import './directory.css';

const TYPES = ['all', 'health', 'legal', 'psychosocial', 'protection'];

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  return online;
}

export default function DirectoryScreen() {
  const { session, update, go } = useSession();
  const [type, setType] = useState('all');
  const [openOnly, setOpenOnly] = useState(false);
  const [helping, setHelping] = useState(false);
  const online = useOnline();
  // "Helping someone else" changes wording only: use key.other when it exists.
  const tr = (key) => {
    if (helping) {
      const other = t(session.language, `${key}.other`);
      if (other !== `${key}.other`) return other;
    }
    return t(session.language, key);
  };

  const result = matchServices(session.triage, directory, rules);
  // If matching returns nothing, list the whole directory so the screen is never empty.
  const unmatched = result.services.length === 0;
  const base = unmatched ? directory.filter((s) => s.type !== 'hotline') : result.services;
  const shown = base.filter((s) => (type === 'all' || s.type === type) && (!openOnly || isOpen(s.hours) === true));
  const hotlines = result.hotlineIds.map((id) => directory.find((s) => s.id === id)).filter(Boolean);

  return (
    <main className="sk dir">
      <div className="screen-head">
        <h1>{tr('dir.title')}</h1>
        <ScreenTools />
      </div>
      <Banner tone="warning">{tr('dir.callWarning')}</Banner>
      {!online && <Banner>{tr('dir.offline')}</Banner>}

      <section className="stack" aria-label={tr('dir.helplines')}>
        <h2>{tr('dir.helplines')}</h2>
        <div className="dir-lines">
          {hotlines.map((h) => (
            <div key={h.id} className="card dir-line">
              <strong>{h.name}</strong>
              {isStale(h.verified_date) && <span><Badge tone="warning">{tr('dir.notConfirmed')}</Badge></span>}
              <CallButton phone={h.phone} label={tr('dir.call')} emergency />
            </div>
          ))}
        </div>
      </section>

      <section className="stack" aria-label={tr('dir.filter')}>
        <div className="dir-chips" role="group" aria-label={tr('dir.filter')}>
          {TYPES.map((k) => (
            <Button key={k} aria-pressed={type === k} onClick={() => setType(k)}>{tr(`type.${k}`)}</Button>
          ))}
        </div>
        <div className="dir-checks">
          <Check label={tr('dir.openNow')} checked={openOnly} onChange={setOpenOnly} />
          <Check label={tr('dir.helping')} checked={helping} onChange={setHelping} />
        </div>
      </section>

      <section className="stack" aria-live="polite">
        <p>{tr(unmatched ? 'dir.all' : 'dir.matches')}</p>
        {result.outOfRegion && <Banner>{tr('dir.outOfRegion')}</Banner>}
        {shown.length === 0 && <Banner>{tr('dir.none')}</Banner>}
        <div className="dir-grid">
          {shown.map((s) => (
            <ServiceCard key={s.id} service={s} tr={tr} online={online}
              selected={session.selectedServiceId === s.id}
              onSelect={() => update({ selectedServiceId: s.id })} />
          ))}
        </div>
      </section>

      <div className="next-steps">
        <Button variant="primary" onClick={() => go('summary')}><Note size={20} aria-hidden="true" /> {tr('dir.summary')}</Button>
        <Button onClick={() => go('contact')}><UserPlus size={20} aria-hidden="true" /> {tr('home.contact')}</Button>
        <Button onClick={() => go('rights')}><Scales size={20} aria-hidden="true" /> {tr('dir.rights')}</Button>
      </div>
    </main>
  );
}

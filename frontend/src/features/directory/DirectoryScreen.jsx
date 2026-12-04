// Owner: Tsion. Reads bundled files only, so it works offline. No location, nothing stored.
import { useEffect, useState } from 'react';
import { useSession } from '../../app/session.jsx';
import { Banner, Button, CallButton, Check, Badge } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import rules from '../../data/rules.json';
import { isOpen, isStale } from '../../lib/freshness.js';
import { t } from '../../lib/i18n.js';
import { matchServices } from '../../lib/match.js';
import ServiceCard from './ServiceCard.jsx';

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
    <main className="stack">
      <h1>{tr('dir.title')}</h1>
      <Banner tone="warning">{tr('dir.callWarning')}</Banner>
      {!online && <Banner>{tr('dir.offline')}</Banner>}
      <div className="two-col">
        <aside className="stack">
          <section className="card stack">
            <h2>{tr('dir.filter')}</h2>
            <div className="row">
              {TYPES.map((k) => (
                <Button key={k} aria-pressed={type === k} onClick={() => setType(k)}>{tr(`type.${k}`)}</Button>
              ))}
            </div>
            <Check label={tr('dir.openNow')} checked={openOnly} onChange={setOpenOnly} />
            <Check label={tr('dir.helping')} checked={helping} onChange={setHelping} />
          </section>
          <section className="card stack">
            <h2>{tr('dir.helplines')}</h2>
            {hotlines.map((h) => (
              <div key={h.id} className="stack">
                <strong>{h.name}</strong>
                {isStale(h.verified_date) && <span><Badge tone="warning">{tr('dir.notConfirmed')}</Badge></span>}
                <CallButton phone={h.phone} label={tr('dir.call')} emergency />
              </div>
            ))}
          </section>
        </aside>
        <section className="stack" aria-live="polite">
          <p>{tr(unmatched ? 'dir.all' : 'dir.matches')}</p>
          {result.outOfRegion && <Banner>{tr('dir.outOfRegion')}</Banner>}
          {shown.length === 0 && <Banner>{tr('dir.none')}</Banner>}
          {shown.map((s) => (
            <ServiceCard key={s.id} service={s} tr={tr} online={online}
              selected={session.selectedServiceId === s.id}
              onSelect={() => update({ selectedServiceId: s.id })} />
          ))}
          <div className="row">
            <Button variant="primary" onClick={() => go('summary')}>{tr('dir.summary')}</Button>
            <Button onClick={() => go('rights')}>{tr('dir.rights')}</Button>
          </div>
        </section>
      </div>
    </main>
  );
}

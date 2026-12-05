// Owner: Venusia. Text lives in locale files, sources and reviewers in data/rights.json.
import { useState } from 'react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Badge, Banner, Button, CallButton } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import cards from '../../data/rights.json';
import { t } from '../../lib/i18n.js';
import { visibleCards } from '../../lib/rights.js';

const legalAid = directory.find((s) => s.id === 'line-ewla');

export default function RightsScreen() {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  const list = visibleCards(cards, session.triage.forms);
  const [openId, setOpenId] = useState(list.some((c) => c.id === 'online') ? 'online' : list[0].id);
  const card = list.find((c) => c.id === openId) ?? list[0];

  return (
    <main className="sk rights">
      <div className="screen-head">
        <h1>{tr('rights.title')}</h1>
        <ScreenTools />
      </div>
      <div className="two-col">
        <nav className="stack rights-nav" aria-label={tr('rights.title')}>
          {list.map((c) => (
            <Button key={c.id} aria-pressed={c.id === card.id} onClick={() => setOpenId(c.id)}>
              {tr(`rights.${c.id}.title`)}
            </Button>
          ))}
        </nav>
        <article className="card stack">
          <h2>{tr(`rights.${card.id}.title`)}</h2>
          <p>{tr(`rights.${card.id}.body`)}</p>
          <Banner>{tr('rights.note')}</Banner>
          <p className="small muted">
            {tr('rights.source')}: {card.url
              ? <a href={card.url} target="_blank" rel="noopener noreferrer">{card.source}</a>
              : card.source}
          </p>
          <div>
            {card.reviewer
              ? <Badge tone="verified">{tr('rights.reviewed')} {card.reviewer}, {card.reviewed_date}</Badge>
              : <Badge tone="warning">{tr('rights.unreviewed')}</Badge>}
          </div>
          <Banner tone="warning">{tr('danger.history')}</Banner>
          {!legalAid.verified_date && <div><Badge tone="warning">{tr('dir.notConfirmed')}</Badge></div>}
          <div className="row"><CallButton phone={legalAid.phone} label={tr('rights.talk')} /></div>
        </article>
      </div>
      <div className="row">
        <Button onClick={() => go('directory')}>{tr('rights.services')}</Button>
        <Button onClick={() => go('contact')}>{tr('rights.contact')}</Button>
        <Button variant="primary" onClick={() => go('closing')}>{tr('rights.finish')}</Button>
      </div>
    </main>
  );
}

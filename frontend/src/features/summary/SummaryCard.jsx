// Large-type card, QR code and call buttons. Nothing is sent.
import { useSession } from '../../app/session.jsx';
import { Badge, Banner, Button, CallButton } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import { t } from '../../lib/i18n.js';
import { summaryText } from '../../lib/summary.js';
import QrCode from './QrCode.jsx';

const helpline = directory.find((s) => s.id === 'line-7711');

export default function SummaryCard({ lines, onEdit }) {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  const title = tr('summary.card.title');
  const centre = directory.find((s) => s.id === session.selectedServiceId);

  return (
    <main className="stack">
      <div className="two-col two-col-main">
        <article className="card stack summary-card">
          <h1>{title}</h1>
          {lines.map((line) => <p key={line}>{line}</p>)}
        </article>
        <aside className="card stack">
          <h2>{tr('summary.qr.title')}</h2>
          <p className="small muted">{tr('summary.qr.body')}</p>
          <QrCode text={summaryText(title, lines)} label={tr('summary.qr.title')} />
        </aside>
      </div>
      <div className="row">
        <Button onClick={onEdit}>{tr('summary.edit')}</Button>
        <Button onClick={() => go('directory')}>{tr('summary.services')}</Button>
        <Button onClick={() => go('rights')}>{tr('consent.rights')}</Button>
      </div>
      <p className="small muted">{tr('summary.wiped')}</p>
      {centre && (
        <p className="small">
          {centre.name}
          {!centre.verified_date && <> <Badge tone="warning">{tr('dir.notConfirmed')}</Badge></>}
        </p>
      )}
      {!helpline.verified_date && <div><Badge tone="warning">7711: {tr('dir.notConfirmed')}</Badge></div>}
      {/* Stays at the bottom of the screen so both buttons show without scrolling (FR-SUM-06). */}
      <div className="call-dock">
        <Banner tone="warning">{tr('summary.callWarning')}</Banner>
        <div className="call-buttons">
          <CallButton phone={helpline.phone} label={tr('summary.callHelpline')} emergency />
          {centre && <CallButton phone={centre.phone} label={tr('summary.callCentre')} />}
        </div>
      </div>
    </main>
  );
}

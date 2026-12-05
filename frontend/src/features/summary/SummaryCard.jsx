// Large-type card, QR code and call buttons. Nothing is sent.
import { ArrowLeft, Buildings, ShieldCheck } from '@phosphor-icons/react';
import { useSession } from '../../app/session.jsx';
import ScreenTools from '../../components/ScreenTools.jsx';
import { Banner, Button } from '../../components/ui.jsx';
import directory from '../../data/directory.json';
import { t } from '../../lib/i18n.js';
import { summaryText } from '../../lib/summary.js';
import CallTile from './CallTile.jsx';
import Fields from './Fields.jsx';
import QrCode from './QrCode.jsx';

const helpline = directory.find((s) => s.id === 'line-7711');

export default function SummaryCard({ rows, onEdit }) {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  const title = tr('summary.card.title');
  const lines = rows.map((r) => `${r.label}: ${r.value}`);
  const centre = directory.find((s) => s.id === session.selectedServiceId);

  return (
    <main className="sk">
      <div className="screen-head">
        <div className="row">
          <h1>{title}</h1>
          <div className="banner banner-info"><ShieldCheck size={20} aria-hidden="true" /> <strong className="small">{tr('summary.notSent')}</strong></div>
        </div>
        <ScreenTools audio="summary.qr.body" talk={false} />
      </div>
      <div className="card-layout">
        <article className="card stack summary-card">
          <Fields rows={rows} className="divided large" />
          <div className="row">
            <Button onClick={onEdit}><ArrowLeft size={24} aria-hidden="true" /> {tr('summary.edit')}</Button>
            <Button onClick={() => go('directory')}><Buildings size={24} aria-hidden="true" /> {tr('summary.services')}</Button>
            <Button onClick={() => go('rights')}>{tr('consent.rights')}</Button>
          </div>
          <p className="small muted">{tr('summary.wiped')}</p>
        </article>
        <section className="card call-panel" aria-label={tr('summary.callTitle')}>
          <h2>{tr('summary.callTitle')}</h2>
          <Banner tone="warning">{tr('summary.callWarning')}</Banner>
          <div className="call-buttons">
            <CallTile emergency label={tr('summary.callHelpline')} name={helpline.name} phone={helpline.phone} flag={helpline.verified_date ? '' : tr('dir.notConfirmed')} />
            {centre && (
              <CallTile
                label={tr('summary.callCentre')}
                name={centre.synthetic ? `${centre.name} (SYNTHETIC)` : centre.name}
                phone={centre.phone}
                flag={centre.verified_date ? '' : tr('dir.notConfirmed')}
                detail={centre.address}
              />
            )}
          </div>
        </section>
        <aside className="card stack qr-panel summary-card">
          <h2>{tr('summary.qr.title')}</h2>
          <p className="small muted">{tr('summary.qr.body')}</p>
          <QrCode text={summaryText(title, lines)} label={tr('summary.qr.title')} />
        </aside>
      </div>
    </main>
  );
}

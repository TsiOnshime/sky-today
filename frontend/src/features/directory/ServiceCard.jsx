import { MapPin } from '@phosphor-icons/react';
import { Badge, Button, CallButton } from '../../components/ui.jsx';
import { isOpen, isStale } from '../../lib/freshness.js';

export default function ServiceCard({ service, tr, selected, online, onSelect }) {
  const open = isOpen(service.hours);
  const stale = isStale(service.verified_date);
  const hours = service.hours.open ? `${service.hours.open} – ${service.hours.close}` : tr('dir.unknown');
  const list = (items) => items.map((i) => tr(`lang.${i}`)).join(', ') || tr('dir.unknown');
  return (
    <article className={`card stack ${selected ? 'selected' : ''}`}>
      <h2>{service.name}</h2>
      <div className="row">
        {service.synthetic && <Badge>SYNTHETIC</Badge>}
        {stale
          ? <Badge tone="warning">{tr('dir.confirm')}</Badge>
          : <Badge tone="verified">{tr('dir.verified')} {service.verified_date}</Badge>}
        <Badge tone={open ? 'verified' : 'info'}>
          {tr(open === null ? 'dir.hoursUnknown' : open ? 'dir.open' : 'dir.closed')}
        </Badge>
      </div>
      {stale && service.verified_date && <p className="small muted">{tr('dir.lastChecked')} {service.verified_date}</p>}
      <div className="small">
        <p><strong>{tr('dir.type')}:</strong> {tr(`type.${service.type}`)}</p>
        <p><strong>{tr('dir.address')}:</strong> {service.address || tr('dir.unknown')}</p>
        <p><strong>{tr('dir.hours')}:</strong> {hours}</p>
        <p><strong>{tr('dir.cost')}:</strong> {tr(`cost.${service.cost}`)}</p>
        <p><strong>{tr('dir.languages')}:</strong> {list(service.languages)}</p>
        <p><strong>{tr('dir.access')}:</strong> {service.accessibility || tr('dir.unknown')}</p>
      </div>
      <div className="row">
        <CallButton phone={service.phone} label={tr('dir.call')} />
        {service.address && online && (
          <a className="btn" target="_blank" rel="noopener noreferrer"
            href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(service.address)}`}>
            <MapPin size={24} aria-hidden="true" /> {tr('dir.directions')}
          </a>
        )}
        <Button aria-pressed={selected} onClick={onSelect}>{tr(selected ? 'dir.chosen' : 'dir.choose')}</Button>
      </div>
      {service.address && <p className="small muted">{tr('dir.mapWarning')}</p>}
    </article>
  );
}

import { CheckCircle, Clock, MapPin, Money, Translate, Wheelchair } from '@phosphor-icons/react';
import { Badge, Button, CallButton } from '../../components/ui.jsx';
import { isOpen, isStale } from '../../lib/freshness.js';
import { mapUrl } from '../../lib/map.js';

export default function ServiceCard({ service, tr, selected, online, onSelect }) {
  const open = isOpen(service.hours);
  const stale = isStale(service.verified_date);
  const hours = service.hours.open ? `${service.hours.open} – ${service.hours.close}` : tr('dir.unknown');
  const list = (items) => items.map((i) => tr(`lang.${i}`)).join(', ') || tr('dir.unknown');
  const facts = [
    [MapPin, 'dir.address', service.address || tr('dir.unknown')],
    [Clock, 'dir.hours', hours],
    [Money, 'dir.cost', tr(`cost.${service.cost}`)],
    [Translate, 'dir.languages', list(service.languages)],
    [Wheelchair, 'dir.access', service.accessibility || tr('dir.unknown')],
  ];
  return (
    <article className={`card svc ${selected ? 'selected' : ''}`}>
      <p className="svc-type">{tr(`type.${service.type}`)}</p>
      <h2>{service.name}</h2>
      <div className="row">
        <Badge tone={open ? 'verified' : 'info'}>
          {tr(open === null ? 'dir.hoursUnknown' : open ? 'dir.open' : 'dir.closed')}
        </Badge>
        {stale
          ? <Badge tone="warning">{tr('dir.confirm')}</Badge>
          : <Badge tone="verified">{tr('dir.verified')} {service.verified_date}</Badge>}
        {service.synthetic && <Badge>SYNTHETIC</Badge>}
      </div>
      {stale && service.verified_date && <p className="small muted">{tr('dir.lastChecked')} {service.verified_date}</p>}
      <dl className="svc-facts">
        {facts.map(([Icon, key, value]) => (
          <div key={key}>
            <Icon size={20} aria-hidden="true" />
            <dt>{tr(key)}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="svc-actions">
        <CallButton phone={service.phone} label={tr('dir.call')} />
        <div className="svc-more">
          {service.address && online && (
            <a className="btn" target="_blank" rel="noopener noreferrer" href={mapUrl(service.address)}>
              <MapPin size={20} aria-hidden="true" /> {tr('dir.directions')}
            </a>
          )}
          <Button aria-pressed={selected} onClick={onSelect}>
            <CheckCircle size={20} weight={selected ? 'fill' : 'regular'} aria-hidden="true" /> {tr(selected ? 'dir.chosen' : 'dir.choose')}
          </Button>
        </div>
        {service.address && online && <p className="small muted">{tr('dir.mapWarning')}</p>}
      </div>
    </article>
  );
}

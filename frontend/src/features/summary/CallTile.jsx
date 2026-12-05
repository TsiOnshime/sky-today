// A large call link. Facts come from the directory data only.
import { House, Phone } from '@phosphor-icons/react';

export default function CallTile({ label, name, phone, detail, flag, emergency = false }) {
  const Icon = emergency ? Phone : House;
  return (
    <a className={`call-tile ${emergency ? 'emergency' : ''}`} href={`tel:${phone}`}>
      <span className="call-top"><span>{name}</span><Icon size={24} aria-hidden="true" /></span>
      <span className="call-number">{phone}</span>
      <span className="visually-hidden">{label}</span>
      {flag && <span className="call-flag">{flag}</span>}
      {detail && <span className="call-detail">{detail}</span>}
    </a>
  );
}

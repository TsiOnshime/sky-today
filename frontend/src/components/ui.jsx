// Shared building blocks. Add here rather than restyling inside a feature.
import { CheckCircle, Info, Phone, Warning, WarningCircle } from '@phosphor-icons/react';

export function Button({ variant, className = '', ...props }) {
  return <button type="button" className={`${variant ? `btn-${variant}` : ''} ${className}`} {...props} />;
}

export function Banner({ tone = 'info', children }) {
  const Icon = tone === 'warning' ? Warning : Info;
  return (
    <div className={`banner banner-${tone}`}>
      <Icon size={24} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function Badge({ tone = 'info', children }) {
  const Icon = { verified: CheckCircle, warning: WarningCircle, info: Info }[tone];
  return (
    <span className={`badge badge-${tone}`}>
      <Icon size={18} aria-hidden="true" /> {children}
    </span>
  );
}

// Any screen using this must also show the call-history warning above it.
export function CallButton({ phone, label, emergency = false }) {
  return (
    <a className={`btn ${emergency ? 'btn-emergency' : 'btn-primary'}`} href={`tel:${phone}`}>
      <Phone size={24} aria-hidden="true" /> {label} {phone}
    </a>
  );
}

export function Check({ label, checked, onChange }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}



// On/off switch. State is shown by the position, the colour AND the On/Off word.
export function Toggle({ id, label, description, note, checked, onChange, onLabel, offLabel }) {
  return (
    <label className="toggle card" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        aria-describedby={`${id}-text`}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="toggle-body">
        <span className="toggle-title">
          {label} <span className="toggle-state">{checked ? onLabel : offLabel}</span>
        </span>
        <span id={`${id}-text`} className="small muted">{description}</span>
        {note && <span className="small muted">{note}</span>}
      </span>
    </label>
  );
}
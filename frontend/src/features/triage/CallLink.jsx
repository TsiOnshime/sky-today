import { useTx } from './tx';

export function CallButton({ number, labelKey, noteKey, emergency }) {
  const t = useTx();
  return (
    <a className={`btn ${emergency ? 'btn--emergency' : 'btn--primary'}`} href={`tel:${number}`}>
      <span>{t(labelKey)} {number}</span>
      {noteKey && <span className="btn__sub">{t(noteKey)}</span>}
    </a>
  );
}

export function CallWarning() {
  const t = useTx();
  return (
    <div className="tri__warn" role="note">
      <strong>{t('warning.call.title')}</strong>
      <p>{t('warning.call.body')}</p>
    </div>
  );
}
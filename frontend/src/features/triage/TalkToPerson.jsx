import { useEffect, useRef } from 'react';
import { useTx } from './tx';
import { CallButton, CallWarning } from './CallLink';

export default function TalkToPerson({ onBack, onOpenCentres }) {
  const t = useTx();
  const head = useRef(null);
  useEffect(() => { head.current?.focus(); }, []);
  return (
    <section className="tri" aria-labelledby="tri-talk">
      <h1 id="tri-talk" className="tri__title" tabIndex={-1} ref={head}>{t('talk.title')}</h1>
      <p className="tri__hint">{t('talk.body')}</p>
      <div className="tri__calls">
        <CallButton number="7711" labelKey="talk.callHelpline" noteKey="talk.helplineNote" />
      </div>
      <CallWarning />
      <div className="tri__actions">
        {onOpenCentres && (
          <button type="button" className="btn btn--outline" onClick={onOpenCentres}>{t('talk.centres')}</button>
        )}
        <button type="button" className="btn btn--text" onClick={onBack}>{t('common.back')}</button>
      </div>
    </section>
  );
}
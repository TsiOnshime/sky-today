import { useEffect, useRef } from 'react';
import { tx as t } from './tx';
import AudioButton from '../../components/AudioButton';

export default function Question({
  step, total, titleKey, hintKey, children,
  onBack, onSkip, onTalk, onContinue, continueKey = 'common.continue', showContinue = true,
  secondary,
}) {
  const head = useRef(null);
  useEffect(() => { head.current?.focus(); }, [titleKey]);

  return (
    <section className="tri" aria-labelledby="tri-title">
      <div className="tri__top">
        <p className="tri__progress">{t('triage.progress').replace('{n}', step).replace('{total}', total)}</p>
        <AudioButton audioKey={titleKey} />
      </div>
      {step === 1 && <p className="tri__intro">{t('triage.opening')}</p>}
      <h1 id="tri-title" className="tri__title" tabIndex={-1} ref={head}>{t(titleKey)}</h1>
      {hintKey && <p className="tri__hint">{t(hintKey)}</p>}

      {children}

      <div className="tri__actions">
        {showContinue && (
          <button type="button" className="btn btn--primary" onClick={onContinue}>{t(continueKey)}</button>
        )}
        <button type="button" className="btn btn--outline" onClick={onTalk}>{t('triage.talkToPerson')}</button>
        <div className="tri__row">
          <button type="button" className="btn btn--text" onClick={onBack}>{t('common.back')}</button>
          <button type="button" className="btn btn--text" onClick={onSkip}>{t('common.skip')}</button>
        </div>
        {secondary}
      </div>
    </section>
  );
}
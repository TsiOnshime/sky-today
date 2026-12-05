import { useEffect, useRef } from 'react';
import { tx as t } from './tx';
import { useSession } from '../../app/session.jsx';
import AudioButton from '../../components/AudioButton';
import { CallButton, CallWarning } from './CallLink';

export default function DangerScreen({ onContinue, onTalk, onBack }) {
  const { update } = useSession();
  const goTriage = () => update({ screen: 'triage' });
  const doContinue = onContinue ?? goTriage;
  const doBack = onBack ?? goTriage;
  const head = useRef(null);
  useEffect(() => { head.current?.focus(); }, []);

  return (
    <section className="tri tri--danger" aria-labelledby="tri-danger">
      <div className="tri__top">
        <p className="tri__progress">{t('danger.eyebrow')}</p>
        <AudioButton audioKey="danger.title" />
      </div>
      <h1 id="tri-danger" className="tri__title" tabIndex={-1} ref={head}>{t('danger.title')}</h1>
      <p className="tri__hint">{t('danger.body')}</p>

      <div className="tri__calls">
        <CallButton emergency number="991" labelKey="danger.callPolice" noteKey="danger.policeNote" />
        <CallButton emergency number="7711" labelKey="danger.callHelpline" noteKey="danger.helplineNote" />
      </div>
      <CallWarning />

      <div className="tri__actions">
        <button type="button" className="btn btn--primary" onClick={doContinue}>{t('danger.continue')}</button>
        {onTalk && (
          <button type="button" className="btn btn--outline" onClick={onTalk}>{t('triage.talkToPerson')}</button>
        )}
        <button type="button" className="btn btn--text" onClick={doBack}>{t('common.back')}</button>
      </div>
    </section>
  );
}
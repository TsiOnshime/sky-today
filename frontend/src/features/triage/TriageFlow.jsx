import { useState } from 'react';
import { useTx } from './tx';
import regionData from '../../data/regions.json';
import { NEEDS, HAPPENED, AGES, STEPS, EMPTY_TRIAGE } from './Options';
import Question from './Question';
import DangerScreen from './DangerScreen';
import TalkToPerson from './TalkToPerson';
import './triage.css';
const rawRegions = Array.isArray(regionData)
  ? regionData
  : (regionData.regions ?? regionData.items ?? []);

const regionList = rawRegions.map((r) =>
  typeof r === 'string'
    ? { id: r, name: r }
    : { ...r, id: r.id ?? r.code ?? r.value, name: r.name ?? r.label ?? r.en ?? r.id }
);
// Answers live in React state only. No localStorage, sessionStorage, IndexedDB, cookies or URL.

export default function TriageFlow({ initial = EMPTY_TRIAGE, onChange, onDone, onExit, onOpenAI, onOpenCentres }) {
  const t = useTx();
  const label = (key, fallback) => {
    const v = t(key);
    return v && v !== key ? v : fallback;
  };
  const [triage, setTriage] = useState({ ...EMPTY_TRIAGE, ...initial });
  const [view, setView] = useState('safe');
  const [talkFrom, setTalkFrom] = useState('safe');

  const update = (patch) => {
    const next = { ...triage, ...patch };
    setTriage(next);
    onChange?.(next);
    return next;
  };
  const idx = STEPS.indexOf(view);
  const goNext = (next = triage) => {
    if (idx === STEPS.length - 1) onDone?.(next);
    else setView(STEPS[idx + 1]);
  };
  const goBack = () => {
    if (view === 'danger') return setView('safe');
    if (idx <= 0) return onExit?.();
    setView(STEPS[idx - 1]);
  };
  const talk = () => { setTalkFrom(view); setView('talk'); };
  const toggle = (key, id) => {
    const list = triage[key];
    update({ [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] });
  };
  const skip = (patch) => goNext(update(patch));
  const common = { step: idx + 1, total: STEPS.length, onBack: goBack, onTalk: talk };

  if (view === 'talk') return <TalkToPerson onBack={() => setView(talkFrom)} onOpenCentres={onOpenCentres} />;
  if (view === 'danger') return <DangerScreen onBack={goBack} onTalk={talk} onContinue={() => setView('needs')} />;

  if (view === 'safe') {
    const choose = (safe) => {
      update({ safe });
      setView(safe === 'no' ? 'danger' : 'needs'); // one tap, no Continue
    };
    return (
      <Question {...common} titleKey="triage.q1.title" hintKey="triage.q1.hint" showContinue={false} onSkip={() => choose(null)}>
        <div className="tri__choices tri__choices--row" role="group" aria-label={t('triage.q1.title')}>
          <button type="button" className="btn btn--outline" onClick={() => choose('yes')}>{t('common.yes')}</button>
          <button type="button" className="btn btn--outline" onClick={() => choose('no')}>{t('common.no')}</button>
        </div>
      </Question>
    );
  }

  if (view === 'needs') {
    return (
      <Question {...common} titleKey="triage.q2.title" hintKey="triage.q2.hint"
        onContinue={() => goNext()} onSkip={() => skip({ needs: [] })}
        secondary={onOpenAI && (
          <button type="button" className="btn btn--text" onClick={onOpenAI}>{t('triage.aiEntry')}</button>
        )}>
        <fieldset className="tri__fieldset">
          <legend className="tri__sr">{t('triage.q2.title')}</legend>
          {NEEDS.map((id) => (
            <label key={id} className="tri__option">
              <input type="checkbox" checked={triage.needs.includes(id)} onChange={() => toggle('needs', id)} />
              <span>{t(`triage.need.${id}`)}</span>
            </label>
          ))}
        </fieldset>
      </Question>
    );
  }

  if (view === 'happened') {
    return (
      <Question {...common} titleKey="triage.q3.title" hintKey="triage.q3.hint"
        onContinue={() => goNext()} onSkip={() => skip({ happened: [] })}>
        <fieldset className="tri__fieldset">
          <legend className="tri__sr">{t('triage.q3.title')}</legend>
          {HAPPENED.map((id) => (
            <label key={id} className="tri__option">
              <input type="checkbox" checked={triage.happened.includes(id)} onChange={() => toggle('happened', id)} />
              <span>{t(`triage.happened.${id}`)}</span>
            </label>
          ))}
        </fieldset>
      </Question>
    );
  }

  if (view === 'region') {
    return (
      <Question {...common} titleKey="triage.q4.title" hintKey="triage.q4.hint"
        onContinue={() => goNext()} onSkip={() => skip({ region: null })}>
        <fieldset className="tri__fieldset">
          <legend className="tri__sr">{t('triage.q4.title')}</legend>
          {regionList.map((r) => ( 
            <label key={r.id} className="tri__option">
              <input type="radio" name="region" checked={triage.region === r.id} onChange={() => update({ region: r.id })} />
              <span>{label(`region.${r.id}`, r.name)}</span>
            </label>
          ))}
        </fieldset>
      </Question>
    );
  }

  return (
    <Question {...common} titleKey="triage.q5.title" hintKey="triage.q5.hint" continueKey="triage.seeServices"
      onContinue={() => goNext()} onSkip={() => skip({ age: null })}>
      <fieldset className="tri__fieldset">
        <legend className="tri__sr">{t('triage.q5.title')}</legend>
        {AGES.map((id) => (
          <label key={id} className="tri__option">
            <input type="radio" name="age" checked={triage.age === id} onChange={() => update({ age: id })} />
            <span>{t(`triage.age.${id}`)}</span>
          </label>
        ))}
      </fieldset>
    </Question>
  );
}
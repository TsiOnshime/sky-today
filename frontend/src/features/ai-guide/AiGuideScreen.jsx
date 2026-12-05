// Owner: Meron. Optional helper. Typed text stays in this component only and is cleared on send.
import { useEffect, useRef, useState } from 'react';
import { useSession } from '../../app/session.jsx';
import AudioButton from '../../components/AudioButton.jsx';
import { Badge, Banner, Button, Check } from '../../components/ui.jsx';
import dangerData from '../../data/danger.json';
import { aiAllowed, askAssist } from '../../lib/assist.js';
import { isDanger } from '../../lib/danger.js';
import { t } from '../../lib/i18n.js';
import './ai.css';

export default function AiGuideScreen() {
  const { session, update, go } = useSession();
  const [text, setText] = useState('');
  const [status, setStatus] = useState('idle'); // idle | checking | unsure | offline | error
  const request = useRef(null);
  const tr = (key) => t(session.language, key);

  const send = async (event) => {
    event.preventDefault();
    const words = text.trim();
    if (!words) return;
    setText('');
    setStatus('checking');
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 10000);
    const result = await askAssist(words, {
      isDanger: (value) => isDanger(value, dangerData),
      online: navigator.onLine,
      fetcher: (...args) => fetch(...args),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (request.current !== controller) return;
    if (result.kind === 'danger') go('danger');
    else if (result.kind === 'result') {
      update({ triage: { ...session.triage, needs: result.needs, forms: result.forms }, screen: 'directory' });
    } else setStatus(result.kind);
  };

  // Leaving the screen (including Quick Exit) cancels the request and ignores its answer.
  useEffect(() => () => {
    request.current?.abort();
    request.current = null;
  }, []);

  const allowed = aiAllowed(session.triage.age);

  return (
    <main className="stack narrow">
      <h1>{tr('ai.title')}</h1>
      <div className="row">
        <Button variant="primary" onClick={() => go('directory')}>{tr('help.talk')}</Button>
        <Button onClick={() => go('triage')}>{tr('ai.menus')}</Button>
      </div>
      {!allowed && <Banner>{tr('ai.under18')}</Banner>}
      {allowed && (
        <>
          <Banner tone="warning">{tr('ai.disclosure')}</Banner>
          <AudioButton k="ai.disclosure" />
          <Check label={tr('consent.ai')} checked={session.consent.ai}
            onChange={(ai) => {
              if (!ai) { request.current?.abort(); request.current = null; setText(''); setStatus('idle'); }
              update({ consent: { ...session.consent, ai } });
            }} />
          {!session.consent.ai && <p className="small muted">{tr('consent.refusal')}</p>}
          {session.consent.ai && (
            <form className="stack" onSubmit={send}>
              <div><Badge tone="warning">{tr('ai.synthetic')}</Badge></div>
              <label htmlFor="ai-text">{tr('ai.label')}</label>
              <textarea id="ai-text" className="ai-text" rows={4} maxLength={500} value={text}
                onChange={(e) => setText(e.target.value)} disabled={status === 'checking'}
                autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} data-gramm="false" />
              <div><button type="submit" disabled={status === 'checking' || !text.trim()}>{tr('ai.send')}</button></div>
            </form>
          )}
          <div aria-live="polite">
            {status === 'checking' && <p>{tr('ai.checking')}</p>}
            {['unsure', 'offline', 'error'].includes(status) && (
              <div className="stack">
                <Banner>{tr(`ai.${status}`)}</Banner>
                <div><Button variant="primary" onClick={() => go('triage')}>{tr('ai.menus')}</Button></div>
              </div>
            )}
          </div>
        </>
      )}
    </main>
  );
}

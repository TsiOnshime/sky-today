// Plays public/audio/<language>/<key>.mp3, only when tapped. Stops when the screen closes,
// so Quick Exit also silences it.
import { SpeakerHigh, Stop } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useSession } from '../app/session.jsx';
import { t } from '../lib/i18n.js';

export default function AudioButton({ k }) {
  const { session } = useSession();
  const [status, setStatus] = useState('idle'); // idle | playing | missing
  const audio = useRef(null);

  const stop = () => {
    audio.current?.pause();
    audio.current = null;
  };

  useEffect(() => {
    setStatus('idle');
    return stop;
  }, [session.language, k]);

  const toggle = () => {
    if (status === 'playing') {
      stop();
      setStatus('idle');
      return;
    }
    const clip = new Audio(`/audio/${session.language}/${k}.mp3`);
    audio.current = clip;
    const fail = () => audio.current === clip && setStatus('missing');
    clip.onended = () => setStatus('idle');
    clip.onerror = fail;
    setStatus('playing');
    clip.play().catch(fail);
  };

  const Icon = status === 'playing' ? Stop : SpeakerHigh;
  const label = { idle: 'audio.listen', playing: 'audio.stop', missing: 'audio.missing' }[status];
  return (
    <button type="button" onClick={toggle}>
      <Icon size={24} aria-hidden="true" /> {t(session.language, label)}
    </button>
  );
}

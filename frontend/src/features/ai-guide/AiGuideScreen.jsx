// Owner: Meron. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function AiGuideScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>AiGuide (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('directory')}>Next</button>
    </main>
  );
}

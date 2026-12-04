// Owner: Venusia. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function LanguageScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Language (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('triage')}>Next</button>
    </main>
  );
}

// Owner: Venusia. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function TriageScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Triage (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('danger')}>Next</button>
    </main>
  );
}

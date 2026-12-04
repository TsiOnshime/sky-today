// Owner: Anansi. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function SummaryScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Summary (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('rights')}>Next</button>
    </main>
  );
}

// Owner: Venusia. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function ClosingScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Closing (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('decoy')}>Next</button>
    </main>
  );
}

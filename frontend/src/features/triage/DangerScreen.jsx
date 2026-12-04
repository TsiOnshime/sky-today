// Owner: Venusia. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function DangerScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Danger (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('ai')}>Next</button>
    </main>
  );
}

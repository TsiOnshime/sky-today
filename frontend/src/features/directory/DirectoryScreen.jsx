// Owner: Tsion. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function DirectoryScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Directory (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('summary')}>Next</button>
    </main>
  );
}

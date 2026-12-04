// Owner: Venusia. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function RightsScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Rights (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('contact')}>Next</button>
    </main>
  );
}

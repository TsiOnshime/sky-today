// Owner: Beamlak. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function DecoyScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Decoy (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('language')}>Next</button>
    </main>
  );
}

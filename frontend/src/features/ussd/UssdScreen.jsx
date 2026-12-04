// Owner: Tsion. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function UssdScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>Ussd (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('closing')}>Next</button>
    </main>
  );
}

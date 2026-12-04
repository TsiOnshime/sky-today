// Owner: Anansi. Placeholder: replace with the real screen.
import { useSession } from '../../app/session.jsx';

export default function TrustedContactScreen() {
  const { go } = useSession();
  return (
    <main>
      <h1>TrustedContact (SYNTHETIC placeholder)</h1>
      <button onClick={() => go('ussd')}>Next</button>
    </main>
  );
}

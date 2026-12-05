import { useSession } from '../../app/session.jsx';
import { TriageFlow } from './index.js';

export default function TriageScreen() {
  const { session, update } = useSession();
  return (
    <TriageFlow
      initial={session.triage}
      onChange={(triage) => update({ triage })}
      onDone={(triage) => update({ triage, screen: 'directory' })}
      onExit={() => update({ screen: 'home' })}
      onOpenAI={() => update({ screen: 'ai' })}
      onOpenCentres={() => update({ screen: 'directory' })}
    />
  );
}
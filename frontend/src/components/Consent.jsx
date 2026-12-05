// Owner: Anansi. Reusable consent controls.
// Meron: wrap the AI guide like this ->  <ConsentGate choice="ai"> ...AI box... </ConsentGate>
import { useSession } from "../app/session.jsx";
import { t } from "../lib/i18n.js";
import AudioButton from "./AudioButton.jsx";
import { Banner, Toggle } from "./ui.jsx";

// [granted, setGranted] for one choice: 'summary' | 'ai' | 'contact' | 'callback'.
export function useConsent(choice) {
  const { session, update } = useSession();
  const granted = session.consent[choice] === true;
  const setGranted = (value) =>
    update({ consent: { ...session.consent, [choice]: value } });
  return [granted, setGranted];
}

// One switch with its short wording. Defaults to off (the session starts all false).
export function ConsentToggle({ choice, note }) {
  const { session } = useSession();
  const tr = (key) => t(session.language, key);
  const [granted, setGranted] = useConsent(choice);
  return (
    <div className="stack">
      <Toggle
        id={`consent-${choice}`}
        label={tr(`consent.${choice}.title`)}
        description={tr(`consent.${choice}`)}
        note={note}
        checked={granted}
        onChange={setGranted}
        onLabel={tr("consent.on")}
        offLabel={tr("consent.off")}
      />
      <div>
        <AudioButton k={`consent.${choice}`} />
      </div>
    </div>
  );
}

// Shows its children only after she has said yes to this choice.
// If she has not, it shows the switch in place so she can turn it on without leaving the screen.
export function ConsentGate({ choice, children }) {
  const { session } = useSession();
  const [granted] = useConsent(choice);
  if (granted) return children;
  return (
    <div className="stack">
      <Banner tone="info">{t(session.language, "consent.gate")}</Banner>
      <ConsentToggle choice={choice} />
    </div>
  );
}

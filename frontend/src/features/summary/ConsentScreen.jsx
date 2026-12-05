// Owner: Anansi. Screen 5 starts here: consent choices come before any summary.
import { useSession } from "../../app/session.jsx";
import { t } from "../../lib/i18n.js";
import { CONSENT_CHOICES, nextAfterConsent } from "../../lib/consent.js";
import { Banner, Button } from "../../components/ui.jsx";
import AudioButton from "../../components/AudioButton.jsx";
import { ConsentToggle } from "../../components/Consent.jsx";

export default function ConsentScreen({ onContinue, onPrivacy }) {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  const goesOn = nextAfterConsent(session.consent) === "build";

  const handleContinue = () => (goesOn ? onContinue() : go("directory"));

  return (
    <main className="narrow stack">
      <h1>{tr("consent.title")}</h1>
      <p>{tr("consent.intro")}</p>
      {/* The refusal note is always shown (spec Appendix B). */}
      <Banner tone="info">{tr("consent.refusal")}</Banner>
      <div>
        <AudioButton k="consent.refusal" />
      </div>

      {CONSENT_CHOICES.map((choice) => (
        <ConsentToggle
          key={choice}
          choice={choice}
          note={choice === "callback" ? tr("consent.callback.note") : undefined}
        />
      ))}

      <div className="row">
        <Button variant="primary" onClick={handleContinue}>
          {tr(goesOn ? "consent.continue" : "consent.continueWithout")}
        </Button>
        <Button onClick={() => go("directory")}>{tr("consent.back")}</Button>
      </div>
      <div className="row">
        <Button onClick={() => go("rights")}>{tr("consent.rights")}</Button>
        <Button onClick={onPrivacy}>{tr("consent.privacyLink")}</Button>
      </div>
    </main>
  );
}

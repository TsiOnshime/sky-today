// Owner: Anansi. Screen 5 starts here: consent choices come before any summary.
import { useSession } from "../../app/session.jsx";
import { t } from "../../lib/i18n.js";
import { CONSENT_CHOICES, nextAfterConsent } from "../../lib/consent.js";
import { Button } from "../../components/ui.jsx";
import { ArrowLeft, ArrowRight, Info } from "@phosphor-icons/react";
import ScreenTools from "../../components/ScreenTools.jsx";
import { ConsentToggle } from "../../components/Consent.jsx";

export default function ConsentScreen({ onContinue, onPrivacy }) {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  const goesOn = nextAfterConsent(session.consent) === "build";

  const handleContinue = () => (goesOn ? onContinue() : go("directory"));

  return (
    <main className="sk page">
      <div className="screen-head">
        <span className="small muted">SYNTHETIC</span>
        <ScreenTools audio="consent.all" />
      </div>
      <h1>{tr("consent.title")}</h1>
      {/* The refusal note is always shown (spec Appendix B). */}
      <div className="banner banner-info banner-large">
        <Info size={28} aria-hidden="true" />
        <p>{tr("consent.refusal")}</p>
      </div>

      <div className="toggles">
      {CONSENT_CHOICES.map((choice) => (
        <ConsentToggle
          key={choice}
          choice={choice}
          note={choice === "callback" ? tr("consent.callback.note") : undefined}
        />
      ))}
      </div>

      <div className="actions">
        <Button onClick={() => go("directory")}>
          <ArrowLeft size={24} aria-hidden="true" /> {tr("consent.back")}
        </Button>
        <Button variant="primary" onClick={handleContinue}>
          {tr(goesOn ? "consent.continue" : "consent.continueWithout")} <ArrowRight size={24} aria-hidden="true" />
        </Button>
      </div>
      <div className="links">
        <Button onClick={() => go("rights")}>{tr("consent.rights")}</Button>
        <Button onClick={onPrivacy}>{tr("consent.privacyLink")}</Button>
      </div>
    </main>
  );
}

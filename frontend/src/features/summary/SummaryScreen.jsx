// Owner: Anansi. Screen 5. Everything lives in this component's state: leaving the screen,
// Quick Exit or a timeout unmounts it and the summary is gone. Nothing is stored or sent.
import { useState } from "react";
import { useSession } from "../../app/session.jsx";
import { t } from "../../lib/i18n.js";
import { LANGUAGES } from "../../lib/languages.js";
import { initialSummary, summaryLines } from "../../lib/summary.js";
import ConsentScreen from "./ConsentScreen.jsx";
import PrivacyNotice from "./PrivacyNotice.jsx";
import ScreenshotWarning from "./ScreenshotWarning.jsx";
import SummaryBuilder from "./SummaryBuilder.jsx";
import SummaryCard from "./SummaryCard.jsx";
import "./summary.css";

const languageNames = Object.fromEntries(LANGUAGES.map((l) => [l.code, l.name]));

export default function SummaryScreen() {
  const { session } = useSession();
  const [step, setStep] = useState("consent"); // consent | privacy | build | warning | card
  const [form, setForm] = useState(() => initialSummary(session));
  const lines = summaryLines(form, (key) => t(session.language, key), languageNames);

  if (step === "privacy") {
    return <PrivacyNotice onBack={() => setStep("consent")} />;
  }
  // No consent, no summary: withdrawing it always brings her back to the choices.
  if (step === "consent" || !session.consent.summary) {
    return (
      <ConsentScreen
        onContinue={() => setStep("build")}
        onPrivacy={() => setStep("privacy")}
      />
    );
  }
  if (step === "build") {
    return (
      <SummaryBuilder
        form={form}
        onChange={setForm}
        lines={lines}
        onBack={() => setStep("consent")}
        onNext={() => setStep("warning")}
      />
    );
  }
  if (step === "warning") {
    return <ScreenshotWarning onBack={() => setStep("build")} onShow={() => setStep("card")} />;
  }
  return <SummaryCard lines={lines} onEdit={() => setStep("build")} />;
}

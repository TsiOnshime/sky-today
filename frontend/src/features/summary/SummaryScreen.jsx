// Owner: Anansi. Screen 5. Steps live in local state, so nothing is stored and Back cannot reopen them.
import { useState } from "react";
import { useSession } from "../../app/session.jsx";
import ConsentScreen from "./ConsentScreen.jsx";
import PrivacyNotice from "./PrivacyNotice.jsx";

export default function SummaryScreen() {
  const { go } = useSession();
  const [step, setStep] = useState("consent"); // 'consent' | 'privacy' | 'build'

  if (step === "consent") {
    return (
      <ConsentScreen
        onContinue={() => setStep("build")}
        onPrivacy={() => setStep("privacy")}
      />
    );
  }
  if (step === "privacy") {
    return <PrivacyNotice onBack={() => setStep("consent")} />;
  }
  // Placeholder: the summary builder, card and QR come in the next pull request (issue #15).
  return (
    <main>
      <h1>Summary (SYNTHETIC placeholder)</h1>
      <button onClick={() => go("rights")}>Next</button>
    </main>
  );
}

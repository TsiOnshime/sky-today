// Owner: Beamlak. First use: set and confirm a code. After that: enter it.
// A wrong code only clears the pad. The 5th wrong code closes it and starts the lockout (lib/pin.js).
import { useRef, useState } from "react";
import { checkPin, hasPin, setPin } from "../../lib/pin.js";
import pinText from "./pinText.json";
import PinPad from "./PinPad.jsx";

export default function PinGate({ language, onClose, onUnlock }) {
  const tx = { ...pinText.en, ...pinText[language] };
  const [mode, setMode] = useState(() => (hasPin() ? "enter" : "set")); // 'enter' | 'set' | 'confirm'
  const [round, setRound] = useState(0); // a new round gives an empty pad
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const first = useRef(""); // the code typed in "set", only until "confirm" (memory only)

  const again = (next, note = "") => {
    setMode(next);
    setMessage(note);
    setRound((n) => n + 1);
  };

  const submit = async (pin) => {
    setBusy(true);
    try {
      if (mode === "enter") {
        const answer = await checkPin(pin);
        if (answer === "ok") return onUnlock();
        if (answer === "locked") return onClose();
        return again("enter");
      }
      if (mode === "set") {
        first.current = pin;
        return again("confirm");
      }
      if (pin !== first.current) {
        first.current = "";
        return again("set", tx.pinMismatch);
      }
      first.current = "";
      if (await setPin(pin)) return onUnlock();
      return again("set", tx.pinFail);
    } finally {
      setBusy(false);
    }
  };

  const title = { enter: tx.pinEnter, set: tx.pinSet, confirm: tx.pinConfirm }[
    mode
  ];
  return (
    <PinPad
      key={`${mode}-${round}`}
      title={title}
      hint={tx.pinHint}
      message={message}
      busy={busy}
      tx={tx}
      onSubmit={submit}
      onCancel={onClose}
    />
  );
}

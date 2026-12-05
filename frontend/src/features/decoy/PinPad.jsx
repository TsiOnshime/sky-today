// Owner: Beamlak. Number pad for the code. It keeps the digits in local state only.
// Nothing is shown, played or vibrated when a code is wrong: the parent just clears the pad.
import { useEffect, useRef, useState } from "react";
import { PIN_MAX, PIN_MIN } from "../../lib/pin.js";

const ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
];

export default function PinPad({
  title,
  hint,
  message,
  busy,
  tx,
  onSubmit,
  onCancel,
}) {
  const [digits, setDigits] = useState("");
  const box = useRef(null);
  const ready = digits.length >= PIN_MIN && !busy;

  const add = (d) =>
    setDigits((v) => (v.length < PIN_MAX && !busy ? v + d : v));
  const back = () => setDigits((v) => v.slice(0, -1));
  const submit = () => {
    if (ready) onSubmit(digits);
  };

  useEffect(() => {
    box.current?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) add(e.key);
      else if (e.key === "Backspace") back();
      else if (e.key === "Enter") {
        e.preventDefault();
        submit();
      } else if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="pin-overlay">
      <div
        className="pin-dialog card stack"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pin-title"
        tabIndex={-1}
        ref={box}
      >
        <h2 id="pin-title">{title}</h2>
        <p className="small muted">{hint}</p>
        <div
          className="pin-dots"
          role="img"
          aria-label={`${digits.length} ${tx.pinDigits}`}
        >
          {Array.from({ length: PIN_MAX }, (_, i) => (
            <span key={i} className={i < digits.length ? "on" : ""} />
          ))}
        </div>
        <p className="small" role="status">
          {message}
        </p>
        <div className="pin-keys">
          {ROWS.flat().map((d) => (
            <button key={d} type="button" onClick={() => add(d)}>
              {d}
            </button>
          ))}
          <button type="button" onClick={() => setDigits("")}>
            {tx.pinClear}
          </button>
          <button type="button" onClick={() => add("0")}>
            0
          </button>
          <button type="button" onClick={back}>
            {tx.pinBack}
          </button>
        </div>
        <div className="row">
          <button type="button" onClick={onCancel}>
            {tx.pinCancel}
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={!ready}
            onClick={submit}
          >
            {tx.pinContinue}
          </button>
        </div>
      </div>
    </div>
  );
}

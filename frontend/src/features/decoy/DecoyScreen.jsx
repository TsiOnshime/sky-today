// An ordinary weather page. Keep every visible word, label and class neutral.
// Strings live in data/weather.json so this screen stays self-contained.
import { Cloud, CloudRain, CloudSun, Sun } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useSession } from "../../app/session.jsx";
import weather from "../../data/weather.json";
import "./decoy.css";
import { isLocked } from "../../lib/pin.js";
import PinGate from "./PinGate.jsx";
import { loadLanguage } from "../../lib/prefs.js";

const ICONS = { sun: Sun, partly: CloudSun, cloud: Cloud, rain: CloudRain };
const HOLD_MS = 3000;

function Sky({ kind, label, size = 32 }) {
  const Icon = ICONS[kind];
  return <Icon size={size} role="img" aria-label={label} />;
}

export default function DecoyScreen() {
  const { session, go } = useSession();
  const [tab, setTab] = useState("today");
  const [pad, setPad] = useState(false);
  const timer = useRef(null);
  const text = weather.text[session.language] ?? weather.text.en;
  const locale = weather.text[session.language] ? session.language : "en";
  const now = weather.current;

  const release = () => clearTimeout(timer.current);
  // Holding the logo for 3 seconds opens the code pad. Nothing shows while holding.
  // During a lockout the hold does nothing at all, so only the weather page is ever visible.
  const hold = () => {
    release();
    timer.current = setTimeout(() => {
      if (!isLocked(localStorage)) setPad(true);
    }, HOLD_MS);
  };
  useEffect(() => release, []);

  const day = (offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toLocaleDateString(locale, {
      weekday: "long",
      day: "numeric",
      month: "short",
    });
  };

  return (
    <main className="wx stack">
      <header className="wx-head">
        <div
          className="wx-brand"
          onPointerDown={hold}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
        >
          <img
            src="/icon-192.png"
            alt=""
            width="40"
            height="40"
            draggable="false"
          />
          <span>{text.brand}</span>
        </div>
        <nav className="row">
          {["today", "week"].map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
            >
              {text[key]}
            </button>
          ))}
        </nav>
      </header>

      <div>
        <h1>{text.city}</h1>
        <p className="small muted">
          {day(0)} · {text.label}
        </p>
      </div>

      {tab === "today" ? (
        <>
          <section className="card wx-now">
            <Sky kind={now.sky} label={text[now.sky]} size={72} />
            <strong className="wx-temp">{now.temp}°C</strong>
            <div>
              <p>{text.condition}</p>
              <p className="muted">
                {text.feels} {now.feels}°
              </p>
            </div>
          </section>
          <section className="card stack">
            <h2>{text.hourly}</h2>
            <ol className="wx-hours">
              {weather.hourly.map((h) => (
                <li key={h.time}>
                  <span>{h.time === "now" ? text.now : h.time}</span>
                  <Sky kind={h.sky} label={text[h.sky]} />
                  <strong>{h.temp}°</strong>
                </li>
              ))}
            </ol>
          </section>
          <section className="wx-facts">
            {["humidity", "wind", "sunrise", "sunset"].map((key) => (
              <div key={key} className="card">
                <p className="small muted">{text[key]}</p>
                <strong>
                  {now[key]}
                  {key === "humidity" ? "%" : ""}
                </strong>
              </div>
            ))}
          </section>
        </>
      ) : (
        <ol className="wx-week card">
          {weather.week.map((d, i) => (
            <li key={i}>
              <span>{day(i)}</span>
              <span className="row">
                <Sky kind={d.sky} label={text[d.sky]} /> {text[d.sky]}
              </span>
              <span>
                {text.high} <strong>{d.high}°</strong> · {text.low} {d.low}°
              </span>
            </li>
          ))}
        </ol>
      )}

      {pad && (
        <PinGate
          language={session.language}
          onClose={() => setPad(false)}
          onUnlock={() => go(loadLanguage() ? "home" : "language")}
        />
      )}
    </main>
  );
}

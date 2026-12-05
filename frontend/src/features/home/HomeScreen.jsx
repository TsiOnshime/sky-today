// Landing page after the PIN: every part of the app is one tap away.
import {
  BellRinging,
  Buildings,
  ChatCircleText,
  ListChecks,
  MapPinLine,
  Note,
  Scales,
  UserPlus,
} from "@phosphor-icons/react";
import { useSession } from "../../app/session.jsx";
import ScreenTools from "../../components/ScreenTools.jsx";
import { getAlarm } from "../../lib/alarm.js";
import { t } from "../../lib/i18n.js";
import { clock, readTrip, storageOrNull } from "../../lib/safeArrival.js";
import "./home.css";

const TILES = [
  ["directory", "directory", Buildings],
  ["questions", "triage", ListChecks],
  ["trip", "trip", MapPinLine],
  ["ai", "ai", ChatCircleText],
  ["summary", "summary", Note],
  ["rights", "rights", Scales],
  ["contact", "contact", UserPlus],
];

export default function HomeScreen() {
  const { session, go } = useSession();
  const tr = (key) => t(session.language, key);
  // A trip that is on stays on this phone, so she can be reminded here and open it in one tap.
  const storage = storageOrNull();
  const trip = storage ? readTrip(storage) : null;
  return (
    <main className="sk home">
      <div className="screen-head">
        <h1>{tr("home.title")}</h1>
        <ScreenTools />
      </div>
      <button
        type="button"
        className="btn-emergency home-alarm"
        onClick={() => go("alarm")}
      >
        <BellRinging size={28} aria-hidden="true" />{" "}
        {tr(getAlarm() ? "alarm.on" : "alarm.title")}
      </button>
      {trip && (
        <button
          type="button"
          className="home-trip-on"
          onClick={() => go("trip")}
        >
          <MapPinLine size={24} aria-hidden="true" />
          <span>
            {tr("home.trip.on").replace(
              "{time}",
              clock(trip.arrive, session.language),
            )}
          </span>
          <strong>{tr("home.trip.open")}</strong>
        </button>
      )}
      <div className="home-grid">
        {TILES.map(([key, screen, Icon]) => (
          <button
            key={key}
            type="button"
            className="home-tile"
            onClick={() => go(screen)}
          >
            <Icon size={32} aria-hidden="true" />
            <span className="home-name">{tr(`home.${key}`)}</span>
            <span className="home-sub">{tr(`home.${key}.sub`)}</span>
          </button>
        ))}
      </div>
    </main>
  );
}

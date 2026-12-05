// An ordinary recipe page. Keep every visible word, label and class neutral.
// Recipes and strings live in data/recipes.json so this screen stays self-contained.
// Nothing chosen here is stored: the saved collection lasts only while the page is open.
import { BookmarkSimple, MagnifyingGlass, X } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useSession } from "../../app/session.jsx";
import data from "../../data/recipes.json";
import { isLocked } from "../../lib/pin.js";
import { loadLanguage } from "../../lib/prefs.js";
import PinGate from "./PinGate.jsx";
import "./decoy.css";

const HOLD_MS = 3000;
const text = data.text.en;
const CATEGORIES = [...new Set(data.recipes.map((r) => r.category))];

// A missing photo leaves a plain tinted box, never a broken-image icon.
function Photo({ file, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`${className} rx-noimg`} role="img" aria-label={alt} />;
  return <img className={className} src={`/recipes/${file}`} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}

function RecipeDialog({ recipe, saved, onToggle, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="rx-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rx-dialog" role="dialog" aria-modal="true" aria-labelledby="rx-title">
        <div className="rx-dialog-head">
          <div>
            <p className="rx-meta">{recipe.time} • {recipe.tag}</p>
            <h2 id="rx-title">{recipe.name}</h2>
          </div>
          <button type="button" className="rx-round" autoFocus aria-label={text.close} onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <Photo key={recipe.name} file={recipe.photo} alt={recipe.name} className="rx-dialog-photo" />
        <p>{recipe.desc}</p>
        <div className="rx-columns">
          <section className="rx-box">
            <h3>{text.ingredients}</h3>
            <ul>{recipe.ingredients.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
          <section className="rx-box">
            <h3>{text.steps}</h3>
            <ol>{recipe.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </section>
        </div>
        <button type="button" className="rx-pill" aria-pressed={saved} onClick={onToggle}>
          <BookmarkSimple size={20} weight={saved ? "fill" : "regular"} aria-hidden="true" />
          {saved ? text.unsave : text.save}
        </button>
      </div>
    </div>
  );
}

export default function DecoyScreen() {
  const { session, go } = useSession();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState(() => new Set());
  const [open, setOpen] = useState(null);
  const [pad, setPad] = useState(false);
  const timer = useRef(null);

  const release = () => clearTimeout(timer.current);
  // Holding the logo for 3 seconds opens the code pad. Nothing shows while holding.
  // During a lockout the hold does nothing at all, so only the recipe page is ever visible.
  const hold = () => {
    release();
    timer.current = setTimeout(() => {
      if (!isLocked(localStorage)) setPad(true);
    }, HOLD_MS);
  };
  useEffect(() => release, []);

  const toggle = (name) =>
    setSaved((old) => {
      const next = new Set(old);
      if (!next.delete(name)) next.add(name);
      return next;
    });

  const needle = query.trim().toLowerCase();
  const list = data.recipes.filter(
    (r) =>
      (!category || r.category === category) &&
      (!savedOnly || saved.has(r.name)) &&
      (!needle || [r.name, r.desc, ...r.ingredients].join(" ").toLowerCase().includes(needle)),
  );

  return (
    <div className="rx" lang="en">
      <header className="rx-head">
        <div className="rx-inner rx-bar">
          <div
            className="rx-brand"
            onPointerDown={hold}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onContextMenu={(e) => e.preventDefault()}
          >
            <img src="/icon-192.png" alt="" width="44" height="44" draggable="false" />
            <span>{text.brand}</span>
          </div>
          <nav className="rx-nav">
            <button type="button" aria-pressed={!savedOnly} onClick={() => setSavedOnly(false)}>{text.explore}</button>
            <button type="button" aria-pressed={savedOnly} onClick={() => { setSavedOnly(true); setCategory(null); }}>
              <BookmarkSimple size={20} aria-hidden="true" /> {text.saved} <span className="rx-count">{saved.size}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="rx-inner rx-main">
        <div className="rx-intro">
          <div>
            <h1>{savedOnly ? text.saved : text.title}</h1>
            <p className="muted">{text.intro}</p>
          </div>
          <label className="rx-search">
            <span className="visually-hidden">{text.searchLabel}</span>
            <MagnifyingGlass size={20} aria-hidden="true" />
            <input type="search" autoComplete="off" value={query} placeholder={text.search} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>

        <div className="rx-chips" role="group" aria-label={text.categories}>
          {[null, ...CATEGORIES].map((c) => (
            <button key={c ?? "all"} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}>{c ?? text.all}</button>
          ))}
        </div>

        {!savedOnly && !category && !needle && <Photo file={data.hero} alt="" className="rx-hero" />}

        {list.length === 0 ? (
          <p className="rx-box">{text.empty}</p>
        ) : (
          <section className="rx-grid">
            {list.map((r) => (
              <article key={r.name} className="rx-card">
                <Photo file={r.photo} alt={r.name} className="rx-photo" />
                <div className="rx-body">
                  <p className="rx-meta">{r.time} • {r.tag}</p>
                  <h2>{r.name}</h2>
                  <p className="muted">{r.desc}</p>
                  <button type="button" className="rx-pill" onClick={() => setOpen(r)}>{text.view}</button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      <footer className="rx-foot">
        <div className="rx-inner">
          <h2>{text.kitchen}</h2>
          <p className="small muted">{text.about}</p>
        </div>
      </footer>

      {open && <RecipeDialog recipe={open} saved={saved.has(open.name)} onToggle={() => toggle(open.name)} onClose={() => setOpen(null)} />}

      {pad && (
        <PinGate
          language={session.language}
          onClose={() => setPad(false)}
          onUnlock={() => go(loadLanguage() ? "home" : "language")}
        />
      )}
    </div>
  );
}

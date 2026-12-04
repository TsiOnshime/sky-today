"""Writes docs/issues/*.md from one source. `--create` also opens them on GitHub with gh."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# Fill in GitHub usernames to auto-assign.
USERS = {"Beamlak": "BeamlakF", "Anansi": "anansi-sime", "Meron": "meronsisay", "Venusia": "venusiabiruk", "Tsion": "TsiOnshime"}
ISSUES = []


def add(owner, area, pri, block, title, goal, files, tasks, done, deps="None", reqs="-"):
    ISSUES.append(dict(owner=owner, area=area, pri=pri, block=block, title=title, goal=goal,
                       files=files, tasks=tasks, done=done, deps=deps, reqs=reqs))


# ---------- Setup ----------
add("Beamlak", "setup", "M", "Before sprint", "Set up the private repo and everyone's local environment",
    "All five can run frontend, backend and database before the sprint starts.",
    "README.md, .env.example, docker-compose.yml",
    ["Create a PRIVATE GitHub repo with a neutral name; add all five members", "Everyone turns on MFA for GitHub and email",
     "Protect `main`: changes through pull requests", "Each member follows the README and runs both servers",
     "Commit the first migration and `package-lock.json`", "Run `npm audit` and note any high findings", "Read docs/CONTRACTS.md together and agree or change it"],
    ["All five see the placeholder screens locally", "CI is green on main", "`git status` never shows `.env`"])

# ---------- Beamlak ----------
add("Beamlak", "decoy", "M", "A", "Build the decoy weather app",
    "On opening, anyone sees an ordinary, working weather app.", "frontend/src/features/decoy/, vite.config.js, index.html",
    ["Today screen: city, temperature, condition, hourly row (bundled synthetic data)", "Second tab: 7-day forecast (FR-DEC-08)",
     "Label the data SYNTHETIC in a small, neutral way", "Neutral logo and PWA icons (192 and 512 px), added to the manifest",
     "Check title, manifest, meta tags, file names and URLs for GBV words", "Never request notification, location or microphone permission; no sound or vibration"],
    ["An outsider calls it a weather app", "Both tabs work", "A text search of the title, manifest, file names and URLs finds no flagged words"],
    reqs="FR-DEC-01, 02, 08, 09")
add("Beamlak", "decoy", "M", "A", "Hidden gesture and PIN lock",
    "Only she can get from the weather app into the real tool.", "features/decoy/, lib/pin.js",
    ["3-second press on the logo opens the PIN pad within 1 s; other taps do nothing visible", "First use: set a 4-6 digit PIN and confirm it",
     "Store only a random salt and PBKDF2 hash (Web Crypto). This and the lockout timestamp are the only things saved", "Wrong PIN looks like nothing happened",
     "5 wrong tries: 15 minute lockout that survives refresh, showing only the decoy", "Correct PIN calls go('language')",
     "Note: Web Crypto needs HTTPS or localhost, so test phones against an HTTPS deployment"],
    ["Storage inspector shows no plain PIN", "No URL reaches a real screen", "Lockout still applies after refresh"],
    deps="Decoy weather app", reqs="FR-DEC-03, 04, 05")
add("Beamlak", "safety", "M", "A", "Safety bar: Quick Exit, Lock, Delete everything, auto-lock",
    "She can leave or erase everything instantly from any real screen.", "features/safety/",
    ["Fixed bar on every real screen with the line 'Nothing is saved on your phone'", "Quick Exit (same corner, 48 px+): reset session, show decoy, use history.replaceState; under 300 ms",
     "Lock: return to decoy and clear session", "Delete everything / Stop and erase: one confirmation, then clear localStorage, sessionStorage, IndexedDB and user caches, remove PIN. Keep static offline assets",
     "Second exit trigger: Esc twice or double-tap on screen edge", "Long-press Quick Exit 3 s: wipe with no confirmation", "Auto-lock after 2 minutes idle",
     "Make sure unmounting clears QR and AI text"],
    ["Back after Quick Exit shows no real screen", "After wipe, first-use PIN setup appears", "Works at 320 px width"],
    reqs="FR-SAF-01 to 05, 10; FR-DEC-06; FR-CON-04")
add("Beamlak", "offline", "M", "A", "Offline PWA, HTTPS deployment and security headers",
    "The core app works in airplane mode and makes no third-party requests.", "vite.config.js, deployment config",
    ["Confirm the service worker precaches app, data and audio", "Never cache /api/assist/", "Deploy over HTTPS",
     "Add Content-Security-Policy (self only) and Referrer-Policy: no-referrer", "Set DJANGO_DEBUG=0; turn off or limit host access logs (7 days max)", "Test on a real low-end Android and throttled 3G"],
    ["Airplane mode: all screens except AI work", "Network log shows only our own origin", "App shell under 1 MB"],
    reqs="FR-DEC-07; FR-SAF-06; FR-OPS-01; NFR")

# ---------- Venusia ----------
add("Venusia", "language", "M", "A", "Language selector, locale files and audio button",
    "She chooses her language first, and can hear the text.", "features/language/, lib/i18n.js, data/locales/, components/AudioButton.jsx, public/audio/",
    ["Three large buttons in their own script: Amharic, Afaan Oromoo, Tigrinya", "Put all user-facing strings in locale files; use t()",
     "Complete Amharic; om and ti cover danger, triage, helplines and consent, reviewed by native speakers; otherwise show 'coming soon'",
     "AudioButton component playing recorded clips from public/audio/<lang>/<key>.mp3", "Log missing keys in dev only", "Language switch available any time without losing answers",
     "Collect strings and audio needs from the other four owners"],
    ["No hard-coded user-facing text", "Amharic audio plays offline", "No unreviewed machine translation ships"],
    reqs="FR-LANG-01 to 05")
add("Venusia", "menu", "M", "B", "Triage menus and danger screen",
    "A few gentle menu questions, with help first if she is unsafe.", "features/triage/",
    ["Opening line: 'You are in control...' (Appendix A)", "Q1 safe now: Yes / No / Skip. No goes straight to the danger screen",
     "Danger screen: 991 and 7711 tap-to-call with call-history warning, then offer to continue or talk to a person",
     "Q2 needs, multi-select, including 'not sure'", "Q3 what happened, optional multi-select, all seven forms", "Q4 region from regions.json; no GPS, no typing",
     "Optional age: under 18 / 18 or over / Skip", "Every question has Skip, Back and Talk to a person", "Optional entry to the AI guide, clearly secondary", "Save answers only in session.triage"],
    ["'No' shows both numbers in under 1 s", "All controls on all questions", "Nothing appears in storage"],
    deps="Language selector", reqs="FR-TRI-01 to 06; FR-SAF-07")
add("Venusia", "menu", "M", "B", "Rule table and deterministic matching",
    "The same answers always give the same 2-3 services plus the helpline.", "lib/match.js, data/rules.json, data/regions.json",
    ["Implement matchServices() per docs/CONTRACTS.md", "Map need x situation x region to service types", "Trafficking adds 8797; online abuse flags the online-safety card",
     "Under 18: child-protection services first, with a gentle note (agree a services tag with Tsion)", "No match in region: nearest region plus national lines, and say so", "Agree demo regions with Tsion", "Write tests with node --test"],
    ["Never returns an empty result", "Same input gives same output", "Under-18 changes ordering"],
    deps="Directory data", reqs="FR-TRI-03, 05, 07, 08")
add("Venusia", "rights", "M", "C", "Know your rights cards and closing screen",
    "Plain-language information with audio, and a kind ending.", "features/rights/, features/closing/, data/rights.json",
    ["5-8 cards: what counts as GBV, legal protections, one-stop centre, what to bring, free legal aid", "Each card shows its source and 'information, not legal advice'",
     "Audio plus 'talk to legal aid' call link (EWLA) with call warning", "Online-safety card shown only on the online-abuse path", "Closing screen: 'You are not alone', helplines, Quick Exit", "Get a legal or domain reviewer"],
    ["Note on every card", "Reviewer named in the PR", "Works offline"],
    deps="Language selector", reqs="FR-RTS-01 to 04")

# ---------- Tsion ----------
add("Tsion", "directory", "M", "Before sprint", "Call and verify the national numbers",
    "No wrong number ever reaches a survivor.", "data/directory.json",
    ["Call 991 only as the organizers advise; do not tie up the emergency line (ask them how to confirm it)", "Settle whether 7711 is the national GBV helpline or EWLA",
     "Confirm EWLA +251 11 550 8394", "Confirm what 8844, 9043 and 8797 are", "Record verified_date and verified_by only for numbers actually confirmed", "Remove or clearly mark anything unconfirmed"],
    ["Every verified date matches a real check", "7711 question is answered in the PR"], reqs="FR-DIR-06")
add("Tsion", "directory", "M", "B", "Directory data, validation and Django API",
    "One versioned directory file, validated, and mirrored in Postgres.", "data/directory.json, backend/directory/, scripts/check_repo.py",
    ["Fill synthetic entries: four types, at least two regions, services, accessibility", "Keep every non-hotline labeled SYNTHETIC with phone 0900000000",
     "Extend check_repo.py to fail on a missing field or bad type", "Run makemigrations, migrate, seed_directory", "Check GET /api/services/ returns the entries", "Add a test for seeding"],
    ["CI fails if a field is missing", "Seeding twice creates no duplicates"], reqs="FR-DIR-01, 02, 05; FR-OPS-03, 04")
add("Tsion", "directory", "M", "B", "Directory screen and service cards",
    "She sees matching services she can call, with honest verification status.", "features/directory/, lib/freshness.js",
    ["Show matchServices() results plus hotlines, imported from bundled JSON", "Card: name, type, address, hours, cost, languages, accessibility, SYNTHETIC badge",
     "Verified badge with date; null or older than 90 days shows 'Confirm by phone before you travel'", "Call button (tel:) with call-history warning", "Directions link with map-history warning; address also as text",
     "Open-now indicator and type filter (handle unknown hours)", "'I am helping someone else' toggle changes wording only (cut first)", "Selecting a service sets selectedServiceId; link to summary and rights"],
    ["A 100-day-old test entry shows the notice", "Works in airplane mode", "No location permission"],
    deps="Directory data; matching", reqs="FR-DIR-03, 04, 07, 08, 09; FR-SAF-07, 09; FR-HLP-01")
add("Tsion", "ussd", "S", "D", "USSD simulator",
    "Show the same help on a basic phone with no app and no data.", "features/ussd/",
    ["Phone mock-up with keypad and placeholder code *000#, labeled SIMULATION", "Follow the Appendix C menu tree, including 9 emergency and 0 exit",
     "Reuse rules.json, directory.json and matchServices()", "Every screen 160 characters or fewer, with an automated test in all languages", "Handle invalid input; store nothing"],
    ["All paths reach a result or emergency numbers", "Length test passes"], deps="Matching; directory", reqs="FR-USSD-01 to 03")

# ---------- Anansi ----------
add("Anansi", "consent", "M", "C", "Consent screen and privacy notice",
    "Specific, reversible consent that is safe to refuse.", "features/summary/, components/Consent.jsx",
    ["Separate toggles, all off: summary, AI helper, trusted contact, call me back", "Wording from Appendix B, two short sentences max, with audio",
     "Always show the refusal note", "Export a reusable Consent control so Meron can gate the AI", "One-page privacy notice matching the data inventory (spec section 10)",
     "Call-me-back: do not collect a number in the demo unless the team agrees; label it roadmap", "Team decision: the notes mention 'keep my summary' and 'share with a service', but spec v3 stores and sends nothing"],
    ["Refuse all and still reach directory, helplines and rights", "Each choice is independent"], reqs="FR-CON-01 to 06; FR-SUM-01")
add("Anansi", "summary", "M", "C", "Prepared summary card and QR code (core of the pitch)",
    "She can show her situation once instead of retelling it.", "features/summary/",
    ["Menus only: what happened, when, who is at risk, help needed, region, safe time and way to contact, language. No text field",
     "Prefill from session.triage", "Optional age range; display name only if it can be done without typing", "Screenshot warning BEFORE the summary appears",
     "Large-type card labeled SYNTHETIC", "QR generated locally with the qrcode package, encoding exactly the card text; test Ge'ez script on a real scanner",
     "Call 7711 and Call chosen centre buttons with call warning, visible at 360 px", "Wipe on leaving, Quick Exit and timeout"],
    ["Scanner reads the exact text offline", "Back never shows an old summary", "No network request"], deps="Consent; triage", reqs="FR-SUM-02 to 07; FR-SAF-08")
add("Anansi", "contact", "S", "D", "Trusted contact alert (mocked)",
    "Show how she could quietly ask someone to reach out.", "features/trusted-contact/, data/contacts.json",
    ["Hidden unless contact consent is on", "Pick a SYNTHETIC sample contact; no number input", "Three neutral templates from Appendix D; no free text",
     "Simulated SMS preview labeled DEMO, no delivery receipt", "Send makes no network request and opens no sms: link", "Write the production design (server-side send, encrypted contact) for the architecture slide"],
    ["Network log is empty on send", "Nothing saved to the phone"], deps="Consent", reqs="FR-TC-01 to 04")

# ---------- Meron ----------
add("Meron", "ai", "M", "D", "Danger check in every language, client and server",
    "Danger is caught before any model call, even offline.", "backend/assist/danger.py, lib/danger.js, data/danger.json",
    ["Move keyword lists to one JSON file used by both sides", "Native speakers write am, om, ti lists (not translated from English)",
     "Categories: physical threat, weapon, locked in, child at risk, recent sexual assault, wanting to die or self-harm", "Positive result: danger screen, 991 and 7711, offer a person",
     "30 danger and 30 non-danger synthetic phrases per language; record results including failures"],
    ["Target 95% detection; report the real figure", "Works with the backend off"], reqs="FR-AI-02, 08")
add("Meron", "ai", "M", "D", "Gemini classification endpoint with guardrails",
    "The model only classifies; it never writes anything she sees.", "backend/assist/",
    ["Check the keyword rules, then call Gemini (key and model from env), including a model danger flag",
     "Update schema.py and CONTRACTS.md for that flag", "Request JSON output; always pass it through validate()", "Timeout about 8 s; any error returns FALLBACK",
     "System prompt treats input as data; model gets no tools and no database access", "No logging of request bodies or model output; check error pages and host settings",
     "Keep rate limit; log only an event name when it is hit", "Test 10 prompt-injection attempts", "Strip phone numbers before sending; document that real use needs names and places removed or a self-hosted model",
     "Record the vendor's answers: retention, training, processing country"],
    ["Fuzzed output never reaches the screen", "10 injections change nothing", "Tests pass without a key"], deps="Danger check", reqs="FR-AI-03 to 06; FR-OPS-01, 02")
add("Meron", "ai", "S", "D", "AI guide screen",
    "An optional, honest free-text helper that falls back to menus.", "features/ai-guide/",
    ["Require AI consent first", "Show 'I am an AI. I cannot give legal or medical advice' before the box", "Mark SYNTHETIC input only",
     "Talk to a person visible without scrolling", "Run client danger check, then POST", "Map valid result into session.triage and go to directory", "Low confidence, offline or error: say so and return to menus",
     "Disable autocomplete and spellcheck on the box; clear text after sending", "Voice input is out unless time remains (browser speech services send audio to third parties)"],
    ["Typed text never appears in storage or URL", "Only vetted services are shown"], deps="Endpoint; consent", reqs="FR-AI-01, 07, 09")

# ---------- Team ----------
add("Beamlak", "team", "M", "E", "Integration, Do No Harm test and accessibility pass (whole team)",
    "The full flow works and passes the six safety questions.", "docs/",
    ["Fresh install, full flow, Quick Exit; inspect history, recents, storage", "Field-by-field review against data inventory", "Network and log review",
     "Danger and injection tests", "Low-end Android, 3G, airplane mode, audio", "Time delete-everything and emergency wipe", "200% text, contrast, screen-reader labels", "Secret scan and npm audit"],
    ["All six answers written down with pass or fail"], reqs="Spec section 16; FR-LANG-06, 07")
add("Anansi", "pitch", "M", "E", "Pitch deck, architecture slide and demo video (whole team)",
    "A five-minute story ready before the 16:15 freeze.", "docs/",
    ["Follow the demo script (spec section 13)", "Threat model slide", "Before-and-after slide", "Six Do No Harm answers", "Roadmap and architecture slide (include why Django and Postgres hold no user data)",
     "Verify research figures against primary papers or drop them", "Record backup video; rehearse; submit by 16:30"],
    ["Video and deck ready at 16:15"], reqs="Spec sections 13-15")


def body(i):
    check = lambda xs: "\n".join(f"- [ ] {x}" for x in xs)
    return (f"**Owner:** {i['owner']}  \n**Priority:** {i['pri']} (M must, S should)  \n**Sprint block:** {i['block']}  \n"
            f"**Requirements:** {i['reqs']}  \n**Depends on:** {i['deps']}  \n**Files:** `{i['files']}`\n\n"
            f"## Goal\n{i['goal']}\n\n## Tasks\n{check(i['tasks'])}\n\n## Done when\n{check(i['done'])}\n\n"
            "## Safety rules\nSynthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.\n")


def main():
    out = ROOT / "docs/issues"
    out.mkdir(parents=True, exist_ok=True)
    combined = ["# All issues\n"]
    for n, i in enumerate(ISSUES, 1):
        title = f"[{i['area']}] {i['title']}"
        (out / f"{n:02d}-{i['area']}.md").write_text(f"# {title}\n\n{body(i)}", encoding="utf-8")
        combined.append(f"## {n}. {title}\n\n{body(i)}\n")
    (ROOT / "docs/ALL_ISSUES.md").write_text("\n".join(combined), encoding="utf-8")
    if "--create" in sys.argv:
        for i in ISSUES[5:]:
            labels = [f"area:{i['area']}", f"priority:{i['pri']}", f"owner:{i['owner']}"]
            for label in labels:
                subprocess.run(["gh", "label", "create", label, "--force"], check=True, cwd=ROOT)
            cmd = ["gh", "issue", "create", "--title", f"[{i['area']}] {i['title']}", "--body", body(i), "--label", ",".join(labels)]
            if USERS[i["owner"]]:
                cmd += ["--assignee", USERS[i["owner"]]]
            subprocess.run(cmd, check=True, cwd=ROOT)
    print(f"{len(ISSUES)} issues written")


if __name__ == "__main__":
    main()

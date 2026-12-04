#!/usr/bin/env python3
"""export: write docs/translations.csv for translators.
import: copy ONLY reviewed text (reviewer name filled in) into the locale files."""
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOCALES = ROOT / "frontend/src/data/locales"
SHEET = ROOT / "docs/translations.csv"
LANGS = ["am", "om", "ti"]
COLUMNS = ["key", "en"] + [c for lang in LANGS for c in (lang, f"{lang}_reviewer")]


def load(lang):
    return json.loads((LOCALES / f"{lang}.json").read_text(encoding="utf-8"))


def export():
    english = load("en")
    tables = {lang: load(lang) for lang in LANGS}
    old = {}
    if SHEET.exists():
        with SHEET.open(encoding="utf-8-sig", newline="") as f:
            old = {r["key"]: r for r in csv.DictReader(f)}
    with SHEET.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, COLUMNS, extrasaction="ignore")
        writer.writeheader()
        for key, text in english.items():
            row = {**old.get(key, {}), "key": key, "en": text}
            for lang in LANGS:
                row[lang] = row.get(lang) or tables[lang].get(key, "")
            writer.writerow(row)
    print(f"wrote {SHEET.relative_to(ROOT)} ({len(english)} strings)")


def import_():
    tables = {lang: load(lang) for lang in LANGS}
    skipped = 0
    with SHEET.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            for lang in LANGS:
                text = (row.get(lang) or "").strip()
                if text and (row.get(f"{lang}_reviewer") or "").strip():
                    tables[lang][row["key"]] = text
                elif text:
                    skipped += 1
    for lang, table in tables.items():
        (LOCALES / f"{lang}.json").write_text(json.dumps(table, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{lang}: {len(table)} reviewed strings")
    print(f"skipped {skipped} without a reviewer")


if __name__ == "__main__":
    {"export": export, "import": import_}[sys.argv[1]]()

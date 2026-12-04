#!/usr/bin/env python3
"""Fails on likely secrets, trackers, or unlabeled non-hotline records."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BAD = {
    "possible Google API key": re.compile(r"AIza[0-9A-Za-z_\-]{30,}"),
    "analytics or tracker": re.compile(r"google-analytics|googletagmanager|gtag\(|hotjar|mixpanel|sentry|fonts\.googleapis", re.I),
}
errors = []
for folder in ("frontend/src", "frontend/index.html", "backend"):
    base = ROOT / folder
    for f in ([base] if base.is_file() else base.rglob("*")):
        if f.suffix in {".js", ".jsx", ".py", ".json", ".html", ".css"}:
            text = f.read_text(encoding="utf-8")
            errors += [f"{f.relative_to(ROOT)}: {name}" for name, rx in BAD.items() if rx.search(text)]
for row in json.loads((ROOT / "frontend/src/data/directory.json").read_text(encoding="utf-8")):
    if row["type"] != "hotline" and not (row["synthetic"] and "SYNTHETIC" in row["name"]):
        errors.append(f"directory entry not labeled SYNTHETIC: {row['id']}")
print("\n".join(errors) or "repo checks passed")
sys.exit(1 if errors else 0)

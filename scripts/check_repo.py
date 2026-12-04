#!/usr/bin/env python3
"""Fails on likely secrets, trackers, or unlabeled non-hotline records."""
import json
import re
import sys
from datetime import date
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
FIELDS = {
    "id": str, "name": str, "type": str, "services": list, "region": str, "address": str,
    "hours": dict, "cost": str, "languages": list, "accessibility": str, "phone": str,
    "verified_date": (str, type(None)), "verified_by": str, "synthetic": bool,
}
TYPES = {"health", "legal", "psychosocial", "protection", "hotline"}


def check_entry(row):
    if not isinstance(row, dict):
        return ["entry is not an object"]
    label = row.get("id", "<no id>")
    problems = [f"{label}: missing field {k}" for k in FIELDS if k not in row]
    problems += [f"{label}: unknown field {k}" for k in row if k not in FIELDS]
    problems += [f"{label}: wrong type for {k}" for k, t in FIELDS.items() if k in row and not isinstance(row[k], t)]
    if problems:
        return problems
    required = ["id", "name", "type", "region", "phone", "cost"]
    if row["type"] != "hotline":
        required += ["address", "services", "languages", "hours", "accessibility"]
    problems += [f"{label}: empty {k}" for k in required if not row[k]]
    if row["type"] not in TYPES:
        problems.append(f"{label}: bad type")
    if row["cost"] not in {"free", "paid", "unknown"}:
        problems.append(f"{label}: bad cost")
    if row["verified_date"] is not None:
        try:
            date.fromisoformat(row["verified_date"])
        except ValueError:
            problems.append(f"{label}: bad verified_date")
        if not row["verified_by"]:
            problems.append(f"{label}: verified_date without verified_by")
    if row["type"] != "hotline" and not (
        row["synthetic"] and "SYNTHETIC" in row["name"] and row["phone"] == "0900000000"
    ):
        problems.append(f"{label}: must be labeled SYNTHETIC with phone 0900000000")
    return problems


rows = json.loads((ROOT / "frontend/src/data/directory.json").read_text(encoding="utf-8"))
for row in rows:
    errors += check_entry(row)
ids = [r.get("id") for r in rows if isinstance(r, dict)]
errors += [f"duplicate id: {i}" for i in sorted({str(i) for i in ids if ids.count(i) > 1})]
print("\n".join(errors) or "repo checks passed")
sys.exit(1 if errors else 0)

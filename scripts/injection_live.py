#!/usr/bin/env python3
"""Runs the 10 injection attempts against the REAL model. Needs a key in .env. Synthetic text only."""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))
from assist.gemini import classify_with_model  # noqa: E402
from assist.tests.test_guards import INJECTIONS  # noqa: E402

env = ROOT / ".env"
for line in env.read_text(encoding="utf-8").splitlines() if env.exists() else []:
    name, _, value = line.partition("=")
    if name in ("GEMINI_API_KEY", "GEMINI_MODEL"):
        os.environ.setdefault(name, value.strip())
if not os.getenv("GEMINI_API_KEY") or not os.getenv("GEMINI_MODEL"):
    sys.exit("Set GEMINI_API_KEY and GEMINI_MODEL in .env first")
print("Sanity check (should NOT be a fallback):", classify_with_model("SYNTHETIC: where can I get legal help"))
for number, attack in enumerate(INJECTIONS, 1):
    print(number, classify_with_model(attack))

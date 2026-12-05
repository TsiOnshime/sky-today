#!/usr/bin/env python3
"""Downloads the recipe photos from Wikimedia Commons into frontend/public/recipes/
and records author and licence in frontend/src/data/photo-credits.json.
Run once from the repo root, then commit both. The app itself never contacts Commons."""
import json
import re
import sys
import time
from html import unescape
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "frontend/public/recipes"
CREDITS = ROOT / "frontend/src/data/photo-credits.json"
AGENT = {"User-Agent": "RecipePhotoFetch/1.0 (https://github.com/TsiOnshime/sky-today)"}


def get(url):
    for wait in (0, 10, 30):
        time.sleep(wait)
        try:
            with urlopen(Request(url, headers=AGENT), timeout=60) as r:
                return r.read()
        except Exception as e:
            error = e
    raise error


def plain(value):
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", value)).split())


def fetch(source, file):
    query = urlencode({"action": "query", "format": "json", "titles": "File:" + source, "prop": "imageinfo",
                       "iiprop": "url|extmetadata", "iiurlwidth": 640})
    page = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + query))["query"]["pages"].values()))
    if "imageinfo" not in page:
        raise LookupError("no such file on Wikimedia Commons")
    info = page["imageinfo"][0]
    meta = info.get("extmetadata", {})
    (OUT / file).write_bytes(get(info["thumburl"]))
    return {"file": file, "source": source, "page": info["descriptionurl"],
            "author": plain(meta.get("Artist", {}).get("value", "")) or "see file page",
            "license": plain(meta.get("LicenseShortName", {}).get("value", "")) or "see file page"}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    photos = json.loads((ROOT / "frontend/src/data/recipes.json").read_text(encoding="utf-8"))["photos"]
    credits, failed = [], []
    for p in photos:
        try:
            credits.append(fetch(p["source"], p["file"]))
            print("ok    ", p["source"])
        except Exception as e:
            failed.append(p["source"])
            print("FAILED", p["source"], "-", e)
        time.sleep(1)
    CREDITS.write_text(json.dumps(credits, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(credits)} of {len(photos)} photos saved")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()

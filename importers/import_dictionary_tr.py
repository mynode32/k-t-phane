"""Imports Turkish Wiktionary's Arabic-word entries into lugat.db as a
general (non-Quran-scoped) Arabic->Turkish dictionary.

Source: kaikki.org's machine-readable extraction of tr.wiktionary.org
(wiktextract, CC BY-SA -- Wiktionary's own license), filtered to Arabic
(lang_code "ar") entries:

    https://kaikki.org/trwiktionary/Arapça/kaikki.org-dictionary-Arapça.jsonl

Real but small (~3,700 lines, ~2,700 unique words) compared to the
Quran-word coverage in word_translations_tr -- unlike an AI guess (see
ROADMAP's note on why translateArabicWord was removed), every entry here
is real, human-written, sourced Turkish, not limited to Quranic
vocabulary, and clearly attributed in the UI as coming from Vikisözlük
rather than the Qur'an.

Each JSONL line is one Wiktionary sense-group for one word/pos pair, e.g.:
    {"word": "شيخ", "lang_code": "ar", "pos": "noun",
     "forms": [{"form": "شَيْخ", "tags": ["canonical"]}, ...],
     "senses": [{"glosses": ["..."]}, ...]}

"word" is the (usually undiacritized) Wiktionary page title; when a
"canonical" form is present under forms it carries the diacritics, so
it's preferred as the stored headword when available.
"""

import json
import time
from pathlib import Path

import requests

from common import RAW_DIR, open_db

SOURCE_URL = "https://kaikki.org/trwiktionary/Arap%C3%A7a/kaikki.org-dictionary-Arap%C3%A7a.jsonl"
CACHE_PATH = RAW_DIR / "wiktionary_tr_arabic" / "kaikki-arapca.jsonl"
SOURCE_LABEL = "Vikisözlük (tr.wiktionary.org)"
LICENSE = "CC BY-SA 4.0"
MAX_RETRIES = 5


def fetch_jsonl_text() -> str:
    if CACHE_PATH.exists():
        return CACHE_PATH.read_text(encoding="utf-8")
    last_error: requests.RequestException | None = None
    for attempt in range(MAX_RETRIES):
        try:
            resp = requests.get(
                SOURCE_URL, timeout=60, headers={"User-Agent": "Mozilla/5.0 (Kutuphanem/1.0 personal-use importer)"}
            )
            resp.raise_for_status()
            CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
            CACHE_PATH.write_bytes(resp.content)
            return resp.content.decode("utf-8")
        except requests.RequestException as e:
            last_error = e
            time.sleep(2**attempt)
    raise last_error


def canonical_headword(entry: dict) -> str:
    for form in entry.get("forms", []):
        if "canonical" in form.get("tags", []):
            return form["form"]
    return entry["word"]


def parse_entry(line: str) -> dict | None:
    line = line.strip()
    if not line:
        return None
    entry = json.loads(line)
    if entry.get("lang_code") != "ar":
        return None
    glosses = [g for sense in entry.get("senses", []) for g in sense.get("glosses", [])]
    if not glosses:
        return None
    return {
        "headword_ar": canonical_headword(entry),
        "meaning_tr": "; ".join(dict.fromkeys(glosses)),
    }


def import_entries(conn, lines) -> int:
    conn.execute("DELETE FROM dictionary_entries WHERE source = ?", (SOURCE_LABEL,))
    count = 0
    for line in lines:
        row = parse_entry(line)
        if row is None:
            continue
        conn.execute(
            "INSERT INTO dictionary_entries (headword_ar, meaning_tr, source, license) VALUES (?, ?, ?, ?)",
            (row["headword_ar"], row["meaning_tr"], SOURCE_LABEL, LICENSE),
        )
        count += 1
    conn.commit()
    return count


def main() -> None:
    conn = open_db("lugat")
    text = fetch_jsonl_text()
    count = import_entries(conn, text.splitlines())
    print(f"{count} sözlük maddesi içe aktarıldı ({SOURCE_LABEL})")


if __name__ == "__main__":
    main()

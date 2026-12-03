"""Read-only audit of hadith numbering between Open-Hadith-Data and the app."""
from __future__ import annotations

import csv
import re
import sqlite3
from pathlib import Path

from import_quran_text import normalize_arabic

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data/raw/open_hadith_data"


def words(text: str) -> set[str]:
    return set(re.findall(r"[\u0621-\u064A]{2,}", normalize_arabic(text)))


def match_score(left: str, right: str) -> float:
    a, b = words(left), words(right)
    return len(a & b) / max(len(a), len(b)) if a and b else 0


def main() -> None:
    db = sqlite3.connect(ROOT / "data/library/hadis.db")
    for file in sorted(RAW.glob("*.csv")):
        rows = list(csv.reader(file.open(encoding="utf-8", newline="")))
        samples = [rows[i] for i in (0, 1, 9, 49, 99, 499, 999, len(rows) - 1) if i < len(rows)]
        findings = []
        for number, arabic, commentary in samples:
            target = db.execute("SELECT text_ar FROM hadiths WHERE book_id=? AND hadith_number=?", (file.stem, number)).fetchone()
            findings.append((number, round(match_score(arabic, target[0]), 3) if target else None, len(commentary)))
        print(file.stem, findings, flush=True)


if __name__ == "__main__":
    main()

"""Count exact text links from Open-Hadith-Data into the app's hadith data."""
from __future__ import annotations

import csv
import sqlite3
from collections import defaultdict
from pathlib import Path

from audit_hadeethenc_match import sequence

ROOT = Path(__file__).resolve().parents[1]
db = sqlite3.connect(ROOT / "data/library/hadis.db")
for path in sorted((ROOT / "data/raw/open_hadith_data").glob("*.csv")):
    target: dict[str, list[int]] = defaultdict(list)
    for number, text in db.execute("SELECT hadith_number,text_ar FROM hadiths WHERE book_id=?", (path.stem,)):
        target[" ".join(sequence(text))].append(number)
    rows = 0
    with_commentary = 0
    matched_rows = 0
    matched_hadiths: set[int] = set()
    for source_number, text, commentary in csv.reader(path.open(encoding="utf8", newline="")):
        rows += 1
        if len(commentary.strip()) < 10:
            continue
        with_commentary += 1
        numbers = target.get(" ".join(sequence(text)), [])
        if numbers:
            matched_rows += 1
            matched_hadiths.update(numbers)
    print(path.stem, "rows", rows, "with_commentary", with_commentary,
          "exact_source_rows", matched_rows, "exact_app_hadiths", len(matched_hadiths), flush=True)

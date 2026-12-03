"""Build the packaged, exact-text Arabic commentary database.

Source: https://github.com/mhashim6/Open-Hadith-Data
Database: ODbL 1.0. Contents: DBCL 1.0. The CSV source commentary is stored
unchanged. Exact normalized hadith-text matches prevent edition-number drift.
"""
from __future__ import annotations

import csv
import sqlite3
from collections import defaultdict
from pathlib import Path

from audit_hadeethenc_match import sequence

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "data/raw/open_hadith_data"
HADITH_DB = ROOT / "data/library/hadis.db"
OUTPUT = ROOT / "app/resources/full_arabic_sharh.sqlite"


def main() -> None:
    hadiths = sqlite3.connect(f"file:{HADITH_DB.as_posix()}?mode=ro", uri=True)
    temp = OUTPUT.with_suffix(".sqlite.tmp")
    if temp.exists():
        temp.unlink()
    output = sqlite3.connect(temp)
    output.executescript("""
        CREATE TABLE commentaries (
            book_id TEXT NOT NULL,
            hadith_number REAL NOT NULL,
            source_hadith_number TEXT NOT NULL,
            text_ar TEXT NOT NULL,
            source_url TEXT NOT NULL,
            PRIMARY KEY (book_id, hadith_number)
        );
        CREATE TABLE attribution (
            source_name TEXT NOT NULL,
            source_url TEXT NOT NULL,
            database_license TEXT NOT NULL,
            contents_license TEXT NOT NULL,
            match_method TEXT NOT NULL
        );
    """)
    output.execute(
        "INSERT INTO attribution VALUES (?,?,?,?,?)",
        ("Open-Hadith-Data", "https://github.com/mhashim6/Open-Hadith-Data",
         "ODbL 1.0", "DBCL 1.0", "Exact Arabic text after search normalization"),
    )
    all_count = 0
    for path in sorted(SOURCE_DIR.glob("*.csv")):
        # This map uses full normalized token sequences rather than edition
        # numbers. It can safely link repeated identical narrations.
        target: dict[str, list[int | float]] = defaultdict(list)
        for number, text in hadiths.execute(
            "SELECT hadith_number,text_ar FROM hadiths WHERE book_id=?", (path.stem,)
        ):
            target[" ".join(sequence(text))].append(number)
        count = 0
        with path.open(encoding="utf8", newline="") as file:
            for source_number, source_text, commentary in csv.reader(file):
                if len(commentary.strip()) < 10:
                    continue
                for number in target.get(" ".join(sequence(source_text)), []):
                    output.execute(
                        """INSERT INTO commentaries
                           (book_id,hadith_number,source_hadith_number,text_ar,source_url)
                           VALUES (?,?,?,?,?)
                           ON CONFLICT(book_id,hadith_number) DO UPDATE SET
                             source_hadith_number=excluded.source_hadith_number,
                             text_ar=excluded.text_ar,
                             source_url=excluded.source_url
                           WHERE length(excluded.text_ar) > length(commentaries.text_ar)""",
                        (path.stem, number, source_number, commentary,
                         f"https://github.com/mhashim6/Open-Hadith-Data"),
                    )
                    count += 1
        output.commit()
        print(f"{path.stem}: {count} exact links", flush=True)
        all_count += count
    output.execute("VACUUM")
    output.close()
    temp.replace(OUTPUT)
    verify = sqlite3.connect(f"file:{OUTPUT.as_posix()}?mode=ro", uri=True)
    total = verify.execute("SELECT count(*) FROM commentaries").fetchone()[0]
    verify.close()
    print(f"Packaged {total} hadith commentaries from {all_count} exact links ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

"""Build a small indexed, offline HadeethEnc database for on-demand reads."""
from __future__ import annotations

import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "app/src/renderer/src/data/hadeethenc"
OUTPUT = ROOT / "app/resources/hadeethenc.sqlite"


def main() -> None:
    data = json.loads((SOURCE / "hadeethenc_ar_tr_v1_7_1_71.json").read_text(encoding="utf8"))
    matches = json.loads((SOURCE / "hadeethenc_matches.json").read_text(encoding="utf8"))
    temp = OUTPUT.with_suffix(".sqlite.tmp")
    if temp.exists():
        temp.unlink()
    db = sqlite3.connect(temp)
    db.executescript("""
        CREATE TABLE records (
            id TEXT PRIMARY KEY,
            title_tr TEXT,
            explanation_ar TEXT,
            explanation_tr TEXT,
            references_ar TEXT,
            references_tr TEXT
        );
        CREATE TABLE matches (
            book_id TEXT NOT NULL,
            hadith_number REAL NOT NULL,
            record_id TEXT NOT NULL REFERENCES records(id),
            PRIMARY KEY (book_id, hadith_number, record_id)
        );
        CREATE INDEX idx_matches_hadith ON matches(book_id, hadith_number);
        CREATE TABLE attribution (publisher TEXT, source TEXT, arabic_version TEXT, turkish_version TEXT);
    """)
    db.executemany(
        "INSERT INTO records VALUES (?,?,?,?,?,?)",
        ((r["id"], r.get("title_tr"), r.get("explanation_ar"), r.get("explanation_tr"),
          r.get("references_ar"), r.get("references_tr")) for r in data["records"]),
    )
    for key, ids in matches.items():
        book_id, number = key.split(":", 1)
        db.executemany("INSERT INTO matches VALUES (?,?,?)", ((book_id, float(number), record_id) for record_id in ids))
    db.execute(
        "INSERT INTO attribution VALUES (?,?,?,?)",
        (data.get("publisher"), data.get("source"), data.get("arabic_version"), data.get("turkish_version")),
    )
    counts = db.execute("SELECT (SELECT count(*) FROM records),(SELECT count(*) FROM matches)").fetchone()
    if counts[0] != 2150 or counts[1] < 3637:
        raise RuntimeError(f"Unexpected HadeethEnc coverage: {counts}")
    db.commit()
    db.close()
    temp.replace(OUTPUT)
    print(f"Packaged {counts[0]} records and {counts[1]} matches: {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()

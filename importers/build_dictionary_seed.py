"""Package the already imported Turkish dictionary for desktop upgrades.

The seed is copied from the project's lugat.db, not fetched at runtime.
Only the public dictionary_entries table is included.
"""
from __future__ import annotations

import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data/library/lugat.db"
OUTPUT = ROOT / "app/resources/dictionary_seed.sqlite"


def main() -> None:
    source = sqlite3.connect(f"file:{SOURCE.as_posix()}?mode=ro", uri=True)
    temp = OUTPUT.with_suffix(".sqlite.tmp")
    if temp.exists():
        temp.unlink()
    output = sqlite3.connect(temp)
    output.execute("CREATE TABLE entries (headword_ar TEXT NOT NULL, meaning_tr TEXT NOT NULL, source TEXT NOT NULL, license TEXT NOT NULL)")
    rows = source.execute("SELECT headword_ar,meaning_tr,source,license FROM dictionary_entries ORDER BY id")
    output.executemany("INSERT INTO entries VALUES (?,?,?,?)", rows)
    count = output.execute("SELECT count(*) FROM entries").fetchone()[0]
    if count == 0:
        raise RuntimeError("Refusing to package an empty dictionary")
    output.commit()
    output.close()
    source.close()
    temp.replace(OUTPUT)
    print(f"Packaged {count} dictionary entries in {OUTPUT}")


if __name__ == "__main__":
    main()

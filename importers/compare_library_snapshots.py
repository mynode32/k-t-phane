"""Compare installed and workspace library row counts without changing either copy.

Usage: python importers/compare_library_snapshots.py [installed-library-directory]
"""
from __future__ import annotations

import os
import sqlite3
import sys
from contextlib import closing
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT / "data/library"
DEFAULT_INSTALLED = Path(os.environ["APPDATA"]) / "kutuphanem/data/library"

TABLES = {
    "catalog": ("sources", "tags", "source_tags"),
    "quran": ("surahs", "ayahs", "meal_sources", "meal_entries", "ayah_metadata"),
    "tefsir": ("tafsir_entries",),
    "hadis": ("hadith_books", "hadith_sections", "hadiths", "hadith_grades"),
    "lugat": ("word_morphology", "word_glosses", "word_translations_tr", "dictionary_entries"),
    "zikir": ("wird_texts",),
    "kitaplar": ("books", "book_sections", "topics", "topic_links", "sira_events", "sira_links"),
}


def count(path: Path, table: str) -> int | None:
    if not path.is_file():
        return None
    with closing(sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)) as db:
        if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?", (table,)).fetchone() is None:
            return None
        return db.execute(f'SELECT count(*) FROM "{table}"').fetchone()[0]


def main() -> None:
    installed = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_INSTALLED
    print(f"Kurulu veri: {installed}")
    print(f"Proje verisi: {WORKSPACE}\n")
    print("| Veritabanı | Tablo | Kurulu | Proje | Durum |")
    print("| --- | --- | ---: | ---: | --- |")
    differences = 0
    for database, tables in TABLES.items():
        for table in tables:
            current = count(installed / f"{database}.db", table)
            project = count(WORKSPACE / f"{database}.db", table)
            same = current == project
            differences += not same
            print(f"| {database} | {table} | {current if current is not None else 'yok'} | {project if project is not None else 'yok'} | {'eşit' if same else 'farklı'} |")
    print(f"\nFarklı tablo sayısı: {differences}. Bu rapor yalnız satır sayısını karşılaştırır; metinlerin aynı olduğunu kanıtlamaz.")


if __name__ == "__main__":
    main()

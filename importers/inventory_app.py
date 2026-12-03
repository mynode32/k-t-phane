"""Print a read-only inventory of the local library databases."""
from __future__ import annotations

import sqlite3
import sys
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data" / "library"


def main() -> None:
    for name in ("catalog", "quran", "tefsir", "hadis", "lugat", "zikir", "kitaplar"):
        path = DB_DIR / f"{name}.db"
        db = sqlite3.connect(f"file:{path.as_posix()}?mode=ro", uri=True)
        print(f"\n## {name} ({path.stat().st_size:,} bytes)")
        for table, sql in db.execute("SELECT name,sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '%fts%'"):
            count = db.execute(f'SELECT count(*) FROM "{table}"').fetchone()[0]
            print(f"{table}: {count} | {sql}")
        db.close()

    base = DB_DIR
    catalog = sqlite3.connect(f"file:{(base / 'catalog.db').as_posix()}?mode=ro", uri=True)
    tafsir = sqlite3.connect(f"file:{(base / 'tefsir.db').as_posix()}?mode=ro", uri=True)
    quran = sqlite3.connect(f"file:{(base / 'quran.db').as_posix()}?mode=ro", uri=True)
    hadith = sqlite3.connect(f"file:{(base / 'hadis.db').as_posix()}?mode=ro", uri=True)
    books = sqlite3.connect(f"file:{(base / 'kitaplar.db').as_posix()}?mode=ro", uri=True)
    lugat = sqlite3.connect(f"file:{(base / 'lugat.db').as_posix()}?mode=ro", uri=True)
    zikir = sqlite3.connect(f"file:{(base / 'zikir.db').as_posix()}?mode=ro", uri=True)
    sharh = sqlite3.connect(f"file:{(ROOT / 'app/resources/full_arabic_sharh.sqlite').as_posix()}?mode=ro", uri=True)
    print("\n## Tefsir sources (entry count; distinct covered ayahs)")
    for source_id, title, author, language in catalog.execute("SELECT id,title,author,language FROM sources WHERE type='tefsir' ORDER BY language,id"):
        entries = tafsir.execute("SELECT surah,ayah_from,ayah_to FROM tafsir_entries WHERE source_id=?", (source_id,)).fetchall()
        covered = len({(s, a) for s, start, end in entries for a in range(start, end + 1)})
        print(source_id, language, title, author, len(entries), covered, sep=" | ")
    print("\n## Meals")
    for row in quran.execute("SELECT m.id,m.title,m.translator,count(e.text) FROM meal_sources m LEFT JOIN meal_entries e ON e.source_id=m.id GROUP BY m.id ORDER BY m.ordering"):
        print(*row, sep=" | ")
    print("\n## Hadith")
    for book_id, title, author, total in hadith.execute("SELECT id,title,author,total_hadiths FROM hadith_books ORDER BY id"):
        row = hadith.execute("SELECT count(*),sum(text_tr IS NOT NULL AND trim(text_tr)<>''),sum(translation_kind='source'),sum(translation_kind='ai'),sum(reference_book IS NOT NULL AND reference_hadith IS NOT NULL),count(distinct section_number) FROM hadiths WHERE book_id=?", (book_id,)).fetchone()
        grades = hadith.execute("SELECT count(*),count(distinct hadith_number) FROM hadith_grades WHERE book_id=?", (book_id,)).fetchone()
        sharh_count = sharh.execute("SELECT count(*) FROM commentaries WHERE book_id=?", (book_id,)).fetchone()[0]
        print(book_id, title, author, total, *row, *grades, sharh_count, sep=" | ")
    matches = json.loads((ROOT / "app/src/renderer/src/data/hadeethenc/hadeethenc_matches.json").read_text(encoding="utf8"))
    match_counts = Counter(key.split(":")[0] for key in matches)
    print("\n## HadeethEnc matched app hadiths")
    for book_id, count in sorted(match_counts.items()):
        print(book_id, count, sep=" | ")
    print("\n## Hadith translation sources")
    for row in hadith.execute("SELECT coalesce(translation_source,'[none]'),coalesce(translation_kind,'[none]'),count(*) FROM hadiths GROUP BY translation_source,translation_kind ORDER BY count(*) DESC"):
        print(*row, sep=" | ")
    print("\n## Books")
    for row in books.execute("SELECT b.id,b.title,b.author,count(s.id),sum(length(s.text)>0) FROM books b LEFT JOIN book_sections s ON s.book_id=b.id GROUP BY b.id ORDER BY b.id"):
        print(*row, sep=" | ")
    print("\n## Topics")
    for row in books.execute("SELECT t.id,t.title,count(l.book_section_id) FROM topics t LEFT JOIN topic_links l ON l.topic_id=t.id GROUP BY t.id"):
        print(*row, sep=" | ")
    print("\n## Sira events")
    for row in books.execute("SELECT e.id,e.name,count(l.book_section_id) FROM sira_events e LEFT JOIN sira_links l ON l.event_id=e.id GROUP BY e.id"):
        print(*row, sep=" | ")
    print("\n## Dictionary sources")
    for row in lugat.execute("SELECT source,count(*) FROM dictionary_entries GROUP BY source"):
        print(*row, sep=" | ")
    print("\n## Word translations")
    print(*lugat.execute("SELECT count(*),sum(meaning_tr IS NOT NULL AND trim(meaning_tr)<>'') FROM word_translations_tr").fetchone(), sep=" | ")
    print("\n## Wird texts")
    for row in zikir.execute("SELECT id,title,collection,day_of_week FROM wird_texts ORDER BY ordering"):
        print(*row, sep=" | ")
    for db in (catalog, tafsir, quran, hadith, books, lugat, zikir, sharh):
        db.close()


if __name__ == "__main__":
    main()

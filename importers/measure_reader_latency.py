"""Read-only timing and payload profile for representative reader queries."""
from __future__ import annotations

import os
import sqlite3
import statistics
import time
from pathlib import Path

LIBRARY = Path(os.environ["APPDATA"]) / "kutuphanem/data/library"
RESOURCES = Path(os.environ["LOCALAPPDATA"]) / "Programs/kutuphanem/resources"
AYETS = ((1, 1), (2, 255), (2, 282), (18, 60), (112, 1))
DEFAULT_TAFSIRS = ("ar-tafsir-al-tabari", "ar-tafsir-ibn-kathir", "tr-tefsir-elmalili-orijinal", "tr-tefsir-tefhim")


def timed(label: str, callback, rounds: int = 8) -> None:
    durations = []
    payload = 0
    for _ in range(rounds):
        start = time.perf_counter()
        rows = callback()
        durations.append((time.perf_counter() - start) * 1000)
        payload = sum(len(row[-1]) for row in rows if isinstance(row[-1], str))
    print(f"{label}: median={statistics.median(durations):.1f} ms; max={max(durations):.1f} ms; payload={payload:,} chars; rows={len(rows)}")


def main() -> None:
    start = time.perf_counter()
    tefsir = sqlite3.connect(f"file:{(LIBRARY / 'tefsir.db').as_posix()}?mode=ro", uri=True)
    tefsir.execute("ATTACH DATABASE ? AS catalog", (f"file:{(LIBRARY / 'catalog.db').as_posix()}?mode=ro",))
    hadis = sqlite3.connect(f"file:{(LIBRARY / 'hadis.db').as_posix()}?mode=ro", uri=True)
    ar_sharh = sqlite3.connect(f"file:{(RESOURCES / 'full_arabic_sharh.sqlite').as_posix()}?mode=ro", uri=True)
    brief = sqlite3.connect(f"file:{(RESOURCES / 'hadeethenc.sqlite').as_posix()}?mode=ro", uri=True)
    print(f"Database connections: {(time.perf_counter() - start) * 1000:.1f} ms")
    try:
        for surah, ayah in AYETS:
            timed(f"Tefsir {surah}:{ayah}, all sources", lambda: tefsir.execute(
                "SELECT t.source_id,t.text FROM tafsir_entries t JOIN catalog.sources s ON s.id=t.source_id WHERE t.surah=? AND ? BETWEEN t.ayah_from AND t.ayah_to ORDER BY s.language,s.title",
                (surah, ayah),
            ).fetchall())
        timed("Tefsir 1:1, four selected sources", lambda: tefsir.execute(
            "SELECT source_id,text FROM tafsir_entries WHERE surah=? AND ? BETWEEN ayah_from AND ayah_to AND source_id IN (?,?,?,?)",
            (1, 1, *DEFAULT_TAFSIRS),
        ).fetchall())
        timed("Tefsir 1:1, source headings", lambda: tefsir.execute(
            "SELECT t.source_id,s.title,t.ayah_from,t.ayah_to FROM tafsir_entries t JOIN catalog.sources s ON s.id=t.source_id WHERE t.surah=? AND ? BETWEEN t.ayah_from AND t.ayah_to AND t.source_id IN (?,?,?,?)",
            (1, 1, *DEFAULT_TAFSIRS),
        ).fetchall())
        timed("Tefsir 1:1, one source", lambda: tefsir.execute(
            "SELECT source_id,text FROM tafsir_entries WHERE surah=? AND ? BETWEEN ayah_from AND ayah_to AND source_id=?",
            (1, 1, DEFAULT_TAFSIRS[0]),
        ).fetchall())
        timed("Hadith Arabic FTS", lambda: hadis.execute(
            "SELECT h.book_id,h.hadith_number,h.text_ar FROM hadiths_fts f JOIN hadiths h ON h.book_id=f.book_id AND h.hadith_number=f.hadith_number WHERE f.text_normalized MATCH ? LIMIT 20",
            ("الله",),
        ).fetchall())
        timed("Hadith paged search count", lambda: hadis.execute(
            "WITH matches AS (SELECT book_id,hadith_number FROM hadiths_tr_fts WHERE text_tr MATCH ?) SELECT count(*) FROM matches",
            ("namaz",),
        ).fetchall())
        timed("Hadith paged search 20", lambda: hadis.execute(
            "WITH matches AS (SELECT book_id,hadith_number,bm25(hadiths_tr_fts) AS rank FROM hadiths_tr_fts WHERE text_tr MATCH ?) "
            "SELECT h.book_id,h.hadith_number,h.text_tr FROM matches m JOIN hadiths h ON h.book_id=m.book_id AND h.hadith_number=m.hadith_number "
            "ORDER BY m.rank,h.book_id,h.hadith_number LIMIT 20",
            ("namaz",),
        ).fetchall())
        timed("Hadith Arabic tafsil", lambda: ar_sharh.execute(
            "SELECT text_ar FROM commentaries WHERE book_id=? AND hadith_number=?", ("bukhari", 1)
        ).fetchall())
        timed("Hadith short explanation", lambda: brief.execute(
            "SELECT r.explanation_ar FROM matches m JOIN records r ON r.id=m.record_id WHERE m.book_id=? AND m.hadith_number=?",
            ("bukhari", 6864),
        ).fetchall())
    finally:
        tefsir.close()
        hadis.close()
        ar_sharh.close()
        brief.close()


if __name__ == "__main__":
    main()

"""Imports the 173,591-entry Arabic-Turkish comprehensive dictionary (Tevakku corpus)
into lugat.db and updates app/resources/dictionary_seed.sqlite + Android assets.
"""

import argparse
import os
import re
import shutil
import sqlite3
import urllib.request
from pathlib import Path

from common import LIBRARY_DIR, RAW_DIR, REPO_ROOT, open_db

SOURCE_URL = (
    "https://raw.githubusercontent.com/cemilfatihcoskun/"
    "turkish_arabic_dictionary/main/backend/database/database.db"
)
CACHE_DB = RAW_DIR / "tevakku" / "tevakku_source.db"

HARAKAT_RE = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")


def normalize_ar_search(text: str) -> str:
    if not text:
        return ""
    s = HARAKAT_RE.sub("", text)
    s = (
        s.replace("أ", "ا")
        .replace("إ", "ا")
        .replace("آ", "ا")
        .replace("ٱ", "ا")
        .replace("ى", "ي")
        .replace("ؤ", "و")
        .replace("ئ", "ي")
    )
    return re.sub(r"\s+", " ", s).strip()


def clean_pipe_meanings(raw: str | None) -> str:
    if not raw:
        return ""
    seen: list[str] = []
    seen_low: set[str] = set()
    for part in raw.split("|"):
        item = re.sub(r"\s+", " ", part).strip(" ,;·")
        if not item:
            continue
        low = item.lower()
        if low not in seen_low:
            seen_low.add(low)
            seen.append(item)
    return " · ".join(seen)


def transform_tevakku_row(
    row: tuple, sentence_map: dict[int, tuple[str, str]]
) -> dict | None:
    wid, w_search, w_ar, m_strong, m_weak, desc, desc_search = row
    primary = clean_pipe_meanings(m_strong)
    secondary = clean_pipe_meanings(m_weak)
    if not primary and not secondary:
        return None
    if not primary:
        primary, secondary = secondary, ""

    word_ar = (w_ar or w_search or "").strip()
    word_norm = normalize_ar_search(w_search or word_ar)
    if not word_ar or not word_norm:
        return None

    morph_note = (desc or "").strip() or None
    morph_norm = normalize_ar_search(desc_search or desc or "") or None
    ex_ar, ex_tr = sentence_map.get(wid, (None, None))

    return {
        "id": int(wid),
        "word_ar": word_ar,
        "word_norm": word_norm,
        "meanings_primary": primary,
        "meanings_secondary": secondary or None,
        "morphology_note": morph_note,
        "morphology_norm": morph_norm,
        "example_ar": (ex_ar or "").strip() or None,
        "example_tr": (ex_tr or "").strip() or None,
    }


def ensure_source_db(custom_path: Path | None = None) -> Path:
    if custom_path and custom_path.exists():
        return custom_path
    if CACHE_DB.exists() and CACHE_DB.stat().st_size > 50_000_000:
        return CACHE_DB
    CACHE_DB.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=180) as resp, open(CACHE_DB, "wb") as out:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            out.write(chunk)
    return CACHE_DB


def rebuild_seed_sqlite(lugat_conn: sqlite3.Connection, seed_path: Path) -> None:
    if seed_path.exists():
        seed_path.unlink()
    seed_path.parent.mkdir(parents=True, exist_ok=True)
    sconn = sqlite3.connect(seed_path)
    sconn.execute(
        "CREATE TABLE entries (headword_ar TEXT NOT NULL, meaning_tr TEXT NOT NULL, source TEXT NOT NULL, license TEXT NOT NULL)"
    )
    sconn.execute(
        """CREATE TABLE arabic_dictionary (
             id INTEGER PRIMARY KEY,
             word_ar TEXT NOT NULL,
             word_norm TEXT NOT NULL,
             meanings_primary TEXT NOT NULL,
             meanings_secondary TEXT,
             morphology_note TEXT,
             morphology_norm TEXT,
             example_ar TEXT,
             example_tr TEXT
           )"""
    )
    dict_rows = lugat_conn.execute(
        "SELECT headword_ar, meaning_tr, source, license FROM dictionary_entries"
    ).fetchall()
    sconn.executemany("INSERT INTO entries VALUES (?, ?, ?, ?)", dict_rows)

    ar_rows = lugat_conn.execute(
        "SELECT id, word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, morphology_norm, example_ar, example_tr FROM arabic_dictionary"
    ).fetchall()
    sconn.executemany(
        "INSERT INTO arabic_dictionary VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", ar_rows
    )
    sconn.commit()
    sconn.execute("VACUUM")
    sconn.close()


def main(source_override: Path | None = None) -> None:
    src_path = ensure_source_db(source_override)
    src_conn = sqlite3.connect(src_path)

    sentence_map: dict[int, tuple[str, str]] = {}
    for ar_s, tr_s, wid in src_conn.execute(
        "SELECT arabic_sentence, turkish_sentence, word_id FROM sentence_translations"
    ):
        if wid not in sentence_map and ar_s:
            sentence_map[int(wid)] = (ar_s, tr_s or "")

    batch: list[tuple] = []
    for raw_row in src_conn.execute(
        """SELECT arabic_word_id, arabic_word_search, arabic_word,
                  turkish_meanings_strong, turkish_meanings_weak,
                  arabic_description, arabic_description_search
           FROM word_translations"""
    ):
        item = transform_tevakku_row(raw_row, sentence_map)
        if item is None:
            continue
        batch.append(
            (
                item["id"],
                item["word_ar"],
                item["word_norm"],
                item["meanings_primary"],
                item["meanings_secondary"],
                item["morphology_note"],
                item["morphology_norm"],
                item["example_ar"],
                item["example_tr"],
            )
        )
    src_conn.close()

    lugat_conn = open_db("lugat")
    lugat_conn.execute("DELETE FROM arabic_dictionary")
    lugat_conn.executemany(
        "INSERT INTO arabic_dictionary VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", batch
    )
    lugat_conn.execute(
        "INSERT INTO arabic_dictionary_fts(arabic_dictionary_fts) VALUES('rebuild')"
    )
    lugat_conn.commit()

    seed_path = REPO_ROOT / "app" / "resources" / "dictionary_seed.sqlite"
    rebuild_seed_sqlite(lugat_conn, seed_path)

    # Export a clean, compacted single-file SQLite copy via VACUUM INTO (works even if desktop app has WAL open)
    android_lugat = (
        REPO_ROOT / "app" / "android" / "app" / "src" / "main" / "assets" / "library" / "lugat.db"
    )
    compact_tmp = LIBRARY_DIR / "lugat_compact.tmp.db"
    if compact_tmp.exists():
        compact_tmp.unlink()
    lugat_conn.execute("PRAGMA wal_checkpoint(PASSIVE)")
    lugat_conn.execute("VACUUM INTO ?", (str(compact_tmp),))
    lugat_conn.close()

    data_lugat = LIBRARY_DIR / "lugat.db"
    if android_lugat.parent.exists():
        shutil.copy2(compact_tmp, android_lugat)

    try:
        shutil.move(str(compact_tmp), str(data_lugat))
        for ext in ("-wal", "-shm"):
            side = Path(str(data_lugat) + ext)
            if side.exists():
                side.unlink()
    except OSError:
        if compact_tmp.exists():
            compact_tmp.unlink()

    appdata = os.environ.get("APPDATA")
    if appdata:
        appdata_lugat = Path(appdata) / "kutuphanem" / "data" / "library" / "lugat.db"
        if appdata_lugat.parent.exists() and android_lugat.exists():
            try:
                for ext in ("-wal", "-shm"):
                    side = Path(str(appdata_lugat) + ext)
                    if side.exists():
                        side.unlink()
                shutil.copy2(android_lugat, appdata_lugat)
            except OSError:
                pass  # Desktop app may be open; dictionarySeed.ts will auto-populate on next launch

    print(
        f"Tamamlandı: {len(batch)} kapsamlı sözlük maddesi lugat.db ({data_lugat.stat().st_size / 1024 / 1024:.2f} MB) ve seed ({seed_path.stat().st_size / 1024 / 1024:.2f} MB) içine aktarıldı."
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=None)
    args = parser.parse_args()
    main(args.source)

import json
from pathlib import Path

import requests
import yaml

from common import RAW_DIR, open_db
from import_quran_text import normalize_arabic

BASE_URL = "https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir"
CATALOG_PATH = Path(__file__).resolve().parent.parent / "catalog.yaml"
SURAH_COUNT = 114
_session = requests.Session()


def load_catalog() -> list[dict]:
    with open(CATALOG_PATH, encoding="utf-8") as f:
        entries = yaml.safe_load(f) or []
    # catalog.yaml also holds Faz 7's non-ayah-based "kitap" entries
    # (imported separately by import_book.py) and Faz 5's OpenITI-sourced
    # tefsirs (imported separately by import_tafsir_openiti.py) — neither
    # has a source_slug, which only this importer's tafsir_api entries use.
    return [e for e in entries if e.get("type") == "tefsir" and "source_slug" in e]


def fetch_surah(slug: str, surah: int) -> list[tuple[int, str]]:
    cache_path = RAW_DIR / "tafsir" / slug / f"{surah}.json"
    if cache_path.exists():
        data = json.loads(cache_path.read_text(encoding="utf-8"))
    else:
        resp = _session.get(f"{BASE_URL}/{slug}/{surah}.json", timeout=30)
        resp.raise_for_status()
        data = resp.json()
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        cache_path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    # Some tafsirs (e.g. Celaleyn) merge several ayahs into one entry and
    # omit the merged-away ayah numbers, so entries are not one-per-position;
    # always use the source's own "ayah" field, never the list position.
    return [(entry["ayah"], entry["text"]) for entry in data]


def import_source(catalog_conn, tefsir_conn, entry: dict) -> int:
    catalog_conn.execute(
        """INSERT OR REPLACE INTO sources
           (id, title, author, death_year_hijri, language, type, origin_url, license)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            entry["id"], entry["title"], entry["author"], entry.get("death_year_hijri"),
            entry["language"], entry["type"], entry.get("origin_url"), entry.get("license"),
        ),
    )
    for group, name in entry.get("tags", {}).items():
        catalog_conn.execute("INSERT OR IGNORE INTO tags (group_name, name) VALUES (?, ?)", (group, name))
        tag_id = catalog_conn.execute(
            "SELECT id FROM tags WHERE group_name = ? AND name = ?", (group, name)
        ).fetchone()[0]
        catalog_conn.execute(
            "INSERT OR IGNORE INTO source_tags (source_id, tag_id) VALUES (?, ?)", (entry["id"], tag_id)
        )
    catalog_conn.commit()

    # Re-importing a source must not leave stale rows behind at ayah
    # numbers a corrected/updated run no longer writes to.
    tefsir_conn.execute("DELETE FROM tafsir_entries WHERE source_id = ?", (entry["id"],))
    tefsir_conn.commit()

    inserted = 0
    for surah in range(1, SURAH_COUNT + 1):
        for ayah, text in fetch_surah(entry["source_slug"], surah):
            tefsir_conn.execute(
                """INSERT OR REPLACE INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text)
                   VALUES (?, ?, ?, ?, ?)""",
                (entry["id"], surah, ayah, ayah, text),
            )
            tefsir_conn.execute(
                """INSERT INTO tafsir_entries_fts (source_id, surah, ayah_from, text_normalized)
                   VALUES (?, ?, ?, ?)""",
                (entry["id"], surah, ayah, normalize_arabic(text)),
            )
            inserted += 1
        tefsir_conn.commit()
    return inserted


def main() -> None:
    catalog_conn = open_db("catalog")
    tefsir_conn = open_db("tefsir")
    # tafsir_entries_fts has no primary key, and per-row deletes on its
    # UNINDEXED columns are full-table scans that get slower as it grows;
    # a full rebuild is cheap since every source is reprocessed below anyway.
    tefsir_conn.execute("DELETE FROM tafsir_entries_fts")
    tefsir_conn.commit()
    for entry in load_catalog():
        count = import_source(catalog_conn, tefsir_conn, entry)
        print(f"{entry['id']}: {count} ayet tefsiri içe aktarıldı")


if __name__ == "__main__":
    main()

import json
import time
from pathlib import Path

import requests
import yaml

from common import RAW_DIR, open_db

BASE_URL = "https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir"
CATALOG_PATH = Path(__file__).resolve().parent.parent / "catalog.yaml"
SURAH_COUNT = 114


def load_catalog() -> list[dict]:
    with open(CATALOG_PATH, encoding="utf-8") as f:
        return yaml.safe_load(f) or []


def fetch_surah(slug: str, surah: int) -> list[str]:
    cache_path = RAW_DIR / "tafsir" / slug / f"{surah}.json"
    if cache_path.exists():
        data = json.loads(cache_path.read_text(encoding="utf-8"))
    else:
        resp = requests.get(f"{BASE_URL}/{slug}/{surah}.json", timeout=30)
        resp.raise_for_status()
        data = resp.json()
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        cache_path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        time.sleep(0.1)
    return [entry["text"] for entry in data]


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

    inserted = 0
    for surah in range(1, SURAH_COUNT + 1):
        texts = fetch_surah(entry["source_slug"], surah)
        for ayah, text in enumerate(texts, start=1):
            tefsir_conn.execute(
                """INSERT OR REPLACE INTO tafsir_entries (source_id, surah, ayah, text)
                   VALUES (?, ?, ?, ?)""",
                (entry["id"], surah, ayah, text),
            )
            tefsir_conn.execute(
                "DELETE FROM tafsir_entries_fts WHERE source_id = ? AND surah = ? AND ayah = ?",
                (entry["id"], surah, ayah),
            )
            tefsir_conn.execute(
                """INSERT INTO tafsir_entries_fts (source_id, surah, ayah, text)
                   VALUES (?, ?, ?, ?)""",
                (entry["id"], surah, ayah, text),
            )
            inserted += 1
        tefsir_conn.commit()
    return inserted


def main() -> None:
    catalog_conn = open_db("catalog")
    tefsir_conn = open_db("tefsir")
    for entry in load_catalog():
        count = import_source(catalog_conn, tefsir_conn, entry)
        print(f"{entry['id']}: {count} ayet tefsiri içe aktarıldı")


if __name__ == "__main__":
    main()

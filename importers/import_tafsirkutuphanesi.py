"""Imports the Turkish tefsir texts cached by download_tefsirkutuphanesi.py
into tefsir.db, alongside catalog.yaml's `language: tr` entries.

Each cached page is one ayah's tefsir HTML fragment. Cleaning it needs two
independent steps because the site's own pages are inconsistent about which
one they use for Turkish letters (verified across books before writing
this): some send the letters as raw UTF-8 bytes, others as plain ASCII with
HTML entities (e.g. Keşşâf's "&acirc;", "&#305;"). Doing both unconditionally
is safe -- html.unescape() on text with no entities is a no-op.
"""

import html
import re
from pathlib import Path

import yaml

from common import open_db
from download_tefsirkutuphanesi import fetch_page, get_ayah_counts
from import_quran_text import normalize_arabic

CATALOG_PATH = Path(__file__).resolve().parent.parent / "catalog.yaml"
_TAG_RE = re.compile(r"<[^>]+>")
_WS_RE = re.compile(r"\s+")


def load_catalog() -> list[dict]:
    with open(CATALOG_PATH, encoding="utf-8") as f:
        entries = yaml.safe_load(f) or []
    return [e for e in entries if "tefsirkutuphanesi_folder" in e]


def clean_text(raw: bytes) -> str:
    text = raw.decode("utf-8")
    text = _TAG_RE.sub(" ", text)
    text = html.unescape(text)
    return _WS_RE.sub(" ", text).strip()


def import_source(catalog_conn, tefsir_conn, entry: dict, ayah_counts: dict[int, int]) -> int:
    catalog_conn.execute(
        """INSERT OR REPLACE INTO sources
           (id, title, author, death_year_hijri, language, type, origin_url, license)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            entry["id"], entry["title"], entry.get("author"), entry.get("death_year_hijri"),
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

    tefsir_conn.execute("DELETE FROM tafsir_entries WHERE source_id = ?", (entry["id"],))
    tefsir_conn.commit()

    folder = entry["tefsirkutuphanesi_folder"]
    inserted = 0
    for surah, count in ayah_counts.items():
        for ayah in range(1, count + 1):
            try:
                text = clean_text(fetch_page(folder, surah, ayah))
            except UnicodeDecodeError:
                # Verified live against the real server (not our own cache or
                # a transfer glitch): a handful of pages are served broken --
                # genuinely truncated mid UTF-8 byte -- on every request, e.g.
                # /Kitaplar/Tefsir/15/003/010.htm. Skipping is honest: we have
                # no valid text for that ayah in this source, not a guess at one.
                print(f"  UYARI: {entry['id']} {surah}:{ayah} sunucudan bozuk geldi, atlandı")
                continue
            if not text:
                continue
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
    ayah_counts = get_ayah_counts()
    for entry in load_catalog():
        count = import_source(catalog_conn, tefsir_conn, entry, ayah_counts)
        print(f"{entry['id']}: {count} ayet tefsiri içe aktarıldı")


if __name__ == "__main__":
    main()

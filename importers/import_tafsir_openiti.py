"""Faz 5: imports a tefsir straight from an OpenITI mARkdown text whose own
editorial headings already mark each block's exact sura/ayah reference
("### || [2.8-15]" etc.) rather than a continuous, un-segmented prose text.

This sidesteps the segmentation risk PROJE.md's Faz 5 section warns about
(fuzzy-matching Qur'an text as anchors inside free prose, which could
misattribute a quote): here the source itself states which ayah(s) each
block covers, so there is no matching/guessing involved, only parsing.
That also means this importer is NOT a general OpenITI-tafsir pipeline --
it only handles texts that carry this same "### || [sura.ayah]" heading
convention. A tefsir without it needs its own dedicated importer (or the
riskier anchor-matching approach) and must not be routed through this one.

Format verified against a real corpus file before writing this parser
(Tafsir al-Qummi, an early Twelver Shîa tefsir, OpenITI id Tafsir04038,
sourced from altafsir.com) -- all 2772 of its ayah headings were checked
to reference real, in-range (surah, ayah) pairs before trusting this parser
against it; see importers/tests/test_import_tafsir_openiti.py.

  "### | [N - <sura name>]"          start of sura N (name is informational
                                      only; the number is what's used)
  "### || [N.M]" / "### || [N.M-K]"  start of the block covering ayah(s)
                                      M(-K) of sura N
  "# "   start of a new paragraph
  "~~"   a line continuing the previous paragraph (manuscript wrapping)
  "PageVnnPnnn" / "msNNN"  digitization pagination artifacts, stripped like
                           import_book.py strips "PageVnnPnnn" -- never
                           printed in the original book
"""

import re
from pathlib import Path

import requests
import yaml

from common import RAW_DIR, open_db
from import_quran_text import normalize_arabic

CATALOG_PATH = Path(__file__).resolve().parent.parent / "catalog.yaml"

_LEVEL1_RE = re.compile(r"^### \|\s*\[(\d+)\s*-")
_LEVEL2_RE = re.compile(r"^### \|\|\s*\[(\d+)\.(\d+)(?:-(\d+))?\]")
_PAGE_RE = re.compile(r"PageV\d+P\d+")
_MS_RE = re.compile(r"\bms\d+\b")


def load_catalog() -> list[dict]:
    with open(CATALOG_PATH, encoding="utf-8") as f:
        entries = yaml.safe_load(f) or []
    # Only this importer's own entries: a "tefsir" with no source_slug (the
    # spa5k/tafsir_api entries import_tafsir.py handles all have one) and no
    # tefsirkutuphanesi_folder (import_tafsirkutuphanesi.py's own entries --
    # those also satisfy "tefsir with no source_slug", so without this second
    # exclusion this importer would try to fetch tefsirkutuphanesi.net's
    # homepage as raw OpenITI text for all 17 of them, find zero ayah
    # headings, and DELETE their real imported rows in favor of 0 new ones).
    return [
        e
        for e in entries
        if e.get("type") == "tefsir" and "source_slug" not in e and "tefsirkutuphanesi_folder" not in e
    ]


def _clean_fragment(text: str) -> str:
    text = _PAGE_RE.sub(" ", text)
    text = _MS_RE.sub(" ", text)
    return re.sub(r"\s+", " ", text).strip()


def parse_openiti_tafsir(raw_text: str) -> list[dict]:
    """Returns an ordered list of {"surah", "ayah_from", "ayah_to", "text"}.
    Any text before a sura's first "### ||" heading (e.g. an unattributed
    chapter preamble) is dropped, not misattributed to an ayah it isn't
    commentary on."""
    lines = raw_text.split("\n")
    try:
        start = next(i for i, l in enumerate(lines) if l.strip() == "#META#Header#End#") + 1
    except StopIteration:
        start = 0

    entries: list[dict] = []
    current: dict | None = None
    paragraphs: list[str] = []
    paragraph: list[str] = []
    cur_surah: int | None = None

    def flush_paragraph():
        if paragraph:
            paragraphs.append(" ".join(paragraph))
            paragraph.clear()

    def flush_entry():
        flush_paragraph()
        if current is not None and paragraphs:
            entries.append({**current, "text": "\n".join(paragraphs)})
        paragraphs.clear()

    for line in lines[start:]:
        m1 = _LEVEL1_RE.match(line)
        if m1:
            flush_entry()
            current = None
            cur_surah = int(m1.group(1))
            continue
        m2 = _LEVEL2_RE.match(line)
        if m2:
            flush_entry()
            ayah_from = int(m2.group(2))
            ayah_to = int(m2.group(3)) if m2.group(3) else ayah_from
            current = {"surah": cur_surah, "ayah_from": ayah_from, "ayah_to": ayah_to}
            continue
        if line.startswith("~~"):
            piece = _clean_fragment(line[2:])
            if piece:
                paragraph.append(piece)
            continue
        if line.startswith("# "):
            flush_paragraph()
            piece = _clean_fragment(line[2:])
            if piece:
                paragraph.append(piece)
            continue
    flush_entry()
    return entries


def fetch_tafsir_text(entry: dict) -> str:
    cache_path = RAW_DIR / "tafsir_openiti" / f"{entry['id']}.txt"
    if cache_path.exists():
        return cache_path.read_text(encoding="utf-8")
    resp = requests.get(entry["origin_url"], timeout=60)
    resp.raise_for_status()
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(resp.text, encoding="utf-8")
    return resp.text


def import_source(catalog_conn, tefsir_conn, entry: dict, raw_text: str) -> int:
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

    tefsir_conn.execute("DELETE FROM tafsir_entries WHERE source_id = ?", (entry["id"],))
    tefsir_conn.execute("DELETE FROM tafsir_entries_fts WHERE source_id = ?", (entry["id"],))

    inserted = 0
    for block in parse_openiti_tafsir(raw_text):
        tefsir_conn.execute(
            """INSERT OR REPLACE INTO tafsir_entries (source_id, surah, ayah_from, ayah_to, text)
               VALUES (?, ?, ?, ?, ?)""",
            (entry["id"], block["surah"], block["ayah_from"], block["ayah_to"], block["text"]),
        )
        tefsir_conn.execute(
            """INSERT INTO tafsir_entries_fts (source_id, surah, ayah_from, text_normalized)
               VALUES (?, ?, ?, ?)""",
            (entry["id"], block["surah"], block["ayah_from"], normalize_arabic(block["text"])),
        )
        inserted += 1
    tefsir_conn.commit()
    return inserted


def main() -> None:
    catalog_conn = open_db("catalog")
    tefsir_conn = open_db("tefsir")
    for entry in load_catalog():
        raw_text = fetch_tafsir_text(entry)
        count = import_source(catalog_conn, tefsir_conn, entry, raw_text)
        print(f"{entry['id']}: {count} ayet aralığı tefsiri içe aktarıldı")


if __name__ == "__main__":
    main()

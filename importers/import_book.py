"""Faz 7's "genel kitap okuyucu" importer (spec §2.6): imports one classical
Arabic book from an OpenITI mARkdown text into books/book_sections, then
links a handful of sections to fixed topics (fıkıh bab karşılaştırma) or
siyer events by matching their own section-heading text — never by guessing
or inventing content that isn't literally in the imported headings.

OpenITI's mARkdown convention used here (verified against real corpus
files before writing this parser, per spec §6's data-verification rule):
  "### |"   a level-1 heading (a book's "kitab"/juz' division)
  "### ||"  a level-2 heading (a "bab" within the preceding level-1 one)
  "# "      the start of a new paragraph
  "~~"      a line continuing the previous paragraph (manuscript wrapping)
  "PageVnnPnnn", "msNNN" and a leading Shamela "AUTO n -" TOC label are
  digitization artifacts (never printed in the original book), so they are
  stripped; everything else in the text -- including inline footnote
  numbers like <<1>> -- is kept exactly as transcribed.

A second, unrelated books use a different heading convention (verified
against el-Hidâye and Nûru'l-Îzâh before writing parse_markdown_numbered):
  "# |1 <title> 1"  a level-1 heading (the trailing "1" echoes the leading one)
  "# |2 <title> 2"  a level-2 heading, same echo
  "# |<title>"      also a level-2 heading, just without the echoed digit
A catalog.yaml entry opts into this with `heading_style: numbered`; entries
without it use the "###"-based parse_markdown above.
"""

import re

import requests
import yaml
from pathlib import Path

from common import RAW_DIR, open_db
from import_quran_text import normalize_arabic

CATALOG_PATH = Path(__file__).resolve().parent.parent / "catalog.yaml"

_HEADER_RE = re.compile(r"^###\s+(\|+)\s*(.*)$")
_NUMBERED_HEADER_RE = re.compile(r"^# \|(\d)?\s*(.*)$")
_PAGE_RE = re.compile(r"PageV\d+P\d+")
_MS_MARKER_RE = re.compile(r"\bms\d+\b")
_AUTO_PREFIX_RE = re.compile(r"^AUTO\s*\d*\s*-?\s*")
_WORD_SPLIT_RE = re.compile(r"[^ء-ي]+")

# spec §2.6's five starter fıkıh topics ("Abdest, Namaz, Zekât gibi bir
# konuya tıkla"), matched against each fiqh book's own section headings.
# "طهارات" (plural) is el-Hidâye's own wording for the same "كتاب" el-Kudûrî
# titles "الطهارة" (singular) -- both are kept since word-matching is exact.
TOPICS = [
    ("taharet", "Taharet / Abdest", ["طهاره", "طهارات"]),
    ("namaz", "Namaz", ["صلاه"]),
    ("zekat", "Zekât", ["زكاه"]),
    ("oruc", "Oruç", ["صوم", "صيام"]),
    ("hac", "Hac", ["حج"]),
]

# spec §2.5's olay indeksi, limited to events this particular imported
# fragment of Ibn Ishaq's Sira actually narrates under its own headings --
# see ROADMAP.md for the events the spec names that this source doesn't cover.
EVENTS = [
    ("fil-vakasi", "Fil Vakası", None, "Mekke", ["فيل"]),
    ("habesistan-hicreti", "Habeşistan'a İlk Hicret", 615, "Habeşistan", ["حبشه"]),
    ("uhud", "Uhud Gazvesi", 3, "Uhud", ["احد"]),
]


def load_catalog() -> list[dict]:
    with open(CATALOG_PATH, encoding="utf-8") as f:
        return yaml.safe_load(f) or []


def _strip_page_markers(text: str) -> str:
    text = _PAGE_RE.sub(" ", text)
    text = _MS_MARKER_RE.sub(" ", text)
    return re.sub(r"\s+", " ", text).strip()


def _clean_title(raw: str) -> str:
    raw = _AUTO_PREFIX_RE.sub("", _strip_page_markers(raw))
    return raw.strip()


def parse_markdown(raw_text: str) -> list[dict]:
    """Returns an ordered list of {"level", "title", "text"} dicts. A
    preamble before the first heading (e.g. an opening basmala) is kept as
    a level-1 section with an empty title rather than silently dropped."""
    lines = raw_text.split("\n")
    try:
        start = next(i for i, l in enumerate(lines) if l.strip() == "#META#Header#End#") + 1
    except StopIteration:
        start = 0

    sections: list[dict] = []
    current = {"level": 1, "title": "", "paragraphs": []}
    paragraph: list[str] = []

    def flush_paragraph():
        if paragraph:
            current["paragraphs"].append(" ".join(paragraph))
            paragraph.clear()

    for line in lines[start:]:
        m = _HEADER_RE.match(line)
        if m:
            flush_paragraph()
            if current["paragraphs"] or current["title"]:
                sections.append(current)
            current = {"level": len(m.group(1)), "title": _clean_title(m.group(2)), "paragraphs": []}
            continue
        if line.startswith("~~"):
            piece = _strip_page_markers(line[2:])
            if piece:
                paragraph.append(piece)
            continue
        if line.startswith("# "):
            flush_paragraph()
            piece = _strip_page_markers(line[2:])
            if piece:
                paragraph.append(piece)
            continue
        if line.strip() == "#":
            flush_paragraph()
            continue
    flush_paragraph()
    if current["paragraphs"] or current["title"]:
        sections.append(current)

    return [
        {"level": s["level"], "title": s["title"], "text": "\n".join(s["paragraphs"])}
        for s in sections
    ]


def parse_markdown_numbered(raw_text: str) -> list[dict]:
    """Same {"level", "title", "text"} shape as parse_markdown, for the
    "# |1 <title> 1" / "# |2 <title> 2" / "# |<title>" heading convention
    (see module docstring). A heading with no digit after "|" is treated as
    level 2 (a bab/fasl under the nearest level-1 kitab), matching how the
    source itself nests it -- this format never goes deeper than that."""
    lines = raw_text.split("\n")
    try:
        start = next(i for i, l in enumerate(lines) if l.strip() == "#META#Header#End#") + 1
    except StopIteration:
        start = 0

    sections: list[dict] = []
    current = {"level": 1, "title": "", "paragraphs": []}
    paragraph: list[str] = []

    def flush_paragraph():
        if paragraph:
            current["paragraphs"].append(" ".join(paragraph))
            paragraph.clear()

    for line in lines[start:]:
        m = _NUMBERED_HEADER_RE.match(line)
        if m:
            flush_paragraph()
            if current["paragraphs"] or current["title"]:
                sections.append(current)
            digit, title = m.group(1), m.group(2)
            if digit:
                title = re.sub(rf"\s+{digit}\s*$", "", title)
            current = {"level": 1 if digit == "1" else 2, "title": _clean_title(title), "paragraphs": []}
            continue
        if line.startswith("~~"):
            piece = _strip_page_markers(line[2:])
            if piece:
                paragraph.append(piece)
            continue
        if line.startswith("# "):
            flush_paragraph()
            piece = _strip_page_markers(line[2:])
            if piece:
                paragraph.append(piece)
            continue
        if line.strip() == "#":
            flush_paragraph()
            continue
    flush_paragraph()
    if current["paragraphs"] or current["title"]:
        sections.append(current)

    return [
        {"level": s["level"], "title": s["title"], "text": "\n".join(s["paragraphs"])}
        for s in sections
    ]


def fetch_book_text(entry: dict) -> str:
    cache_path = RAW_DIR / "kitaplar" / f"{entry['id']}.txt"
    if cache_path.exists():
        return cache_path.read_text(encoding="utf-8")
    resp = requests.get(entry["origin_url"], timeout=60)
    resp.raise_for_status()
    cache_path.parent.mkdir(parents=True, exist_ok=True)
    cache_path.write_text(resp.text, encoding="utf-8")
    return resp.text


def import_book(catalog_conn, kitaplar_conn, entry: dict, raw_text: str) -> int:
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

    kitaplar_conn.execute(
        "INSERT OR REPLACE INTO books (id, source_id, title, author) VALUES (?, ?, ?, ?)",
        (entry["id"], entry["id"], entry["title"], entry["author"]),
    )
    kitaplar_conn.execute("DELETE FROM book_sections WHERE book_id = ?", (entry["id"],))
    kitaplar_conn.execute("DELETE FROM book_sections_fts WHERE book_id = ?", (entry["id"],))

    last_level1_id: int | None = None
    inserted = 0
    parser = parse_markdown_numbered if entry.get("heading_style") == "numbered" else parse_markdown
    for sort, s in enumerate(parser(raw_text)):
        parent_id = last_level1_id if s["level"] >= 2 else None
        cur = kitaplar_conn.execute(
            """INSERT INTO book_sections (book_id, parent_id, sort, title, text)
               VALUES (?, ?, ?, ?, ?)""",
            (entry["id"], parent_id, sort, s["title"], s["text"]),
        )
        section_id = cur.lastrowid
        if s["level"] == 1:
            last_level1_id = section_id
        kitaplar_conn.execute(
            "INSERT INTO book_sections_fts (book_id, section_id, text_normalized) VALUES (?, ?, ?)",
            (entry["id"], section_id, normalize_arabic(f"{s['title']} {s['text']}")),
        )
        inserted += 1
    kitaplar_conn.commit()
    return inserted


def _book_ids_by_tur(catalog_conn, tur: str) -> list[str]:
    rows = catalog_conn.execute(
        """SELECT st.source_id FROM source_tags st
           JOIN tags t ON t.id = st.tag_id
           WHERE t.group_name = 'tur' AND t.name = ?""",
        (tur,),
    ).fetchall()
    return [r[0] for r in rows]


def _book_ids_by_tur_and_mezhep(catalog_conn, tur: str, mezhep: str) -> list[str]:
    rows = catalog_conn.execute(
        """SELECT st.source_id FROM source_tags st
           JOIN tags t ON t.id = st.tag_id
           WHERE t.group_name = 'tur' AND t.name = ?
             AND st.source_id IN (
               SELECT st2.source_id FROM source_tags st2
               JOIN tags t2 ON t2.id = st2.tag_id
               WHERE t2.group_name = 'mezhep' AND t2.name = ?
             )""",
        (tur, mezhep),
    ).fetchall()
    return [r[0] for r in rows]


def _title_words(title: str) -> set[str]:
    words = set()
    for w in _WORD_SPLIT_RE.split(normalize_arabic(title)):
        if not w:
            continue
        words.add(w[2:] if w.startswith("ال") and len(w) > 2 else w)
    return words


def _title_matches(title: str, keywords: list[str]) -> bool:
    words = _title_words(title)
    return any(kw in words for kw in keywords)


def _sections_for_books(kitaplar_conn, book_ids: list[str]) -> list[tuple[int, str]]:
    if not book_ids:
        return []
    placeholders = ",".join("?" for _ in book_ids)
    return kitaplar_conn.execute(
        f"SELECT id, title FROM book_sections WHERE book_id IN ({placeholders})", book_ids
    ).fetchall()


def link_topics(catalog_conn, kitaplar_conn) -> int:
    """Restricted to Hanefî books at the user's explicit request (2026-09-27):
    the other madhhabs' already-imported books (Müzenî/Halîl/Hırakî) are left
    in the library untouched, just no longer surfaced on the Fıkıh screen."""
    for topic_id, title, _ in TOPICS:
        kitaplar_conn.execute("INSERT OR REPLACE INTO topics (id, title) VALUES (?, ?)", (topic_id, title))
    kitaplar_conn.execute("DELETE FROM topic_links")

    sections = _sections_for_books(kitaplar_conn, _book_ids_by_tur_and_mezhep(catalog_conn, "Fıkıh", "Hanefî"))
    count = 0
    for topic_id, _, keywords in TOPICS:
        for section_id, title in sections:
            if _title_matches(title, keywords):
                kitaplar_conn.execute(
                    "INSERT INTO topic_links (topic_id, book_section_id) VALUES (?, ?)", (topic_id, section_id)
                )
                count += 1
    kitaplar_conn.commit()
    return count


def link_sira_events(catalog_conn, kitaplar_conn) -> int:
    for event_id, name, year, place, _ in EVENTS:
        kitaplar_conn.execute(
            "INSERT OR REPLACE INTO sira_events (id, name, year_hijri, place) VALUES (?, ?, ?, ?)",
            (event_id, name, year, place),
        )
    kitaplar_conn.execute("DELETE FROM sira_links")

    sections = _sections_for_books(kitaplar_conn, _book_ids_by_tur(catalog_conn, "Siyer"))
    count = 0
    for event_id, _, _, _, keywords in EVENTS:
        for section_id, title in sections:
            if _title_matches(title, keywords):
                kitaplar_conn.execute(
                    "INSERT INTO sira_links (event_id, book_section_id) VALUES (?, ?)", (event_id, section_id)
                )
                count += 1
    kitaplar_conn.commit()
    return count


def main() -> None:
    catalog_conn = open_db("catalog")
    kitaplar_conn = open_db("kitaplar")
    for entry in load_catalog():
        if entry.get("type") != "kitap":
            continue
        raw_text = fetch_book_text(entry)
        count = import_book(catalog_conn, kitaplar_conn, entry, raw_text)
        print(f"{entry['id']}: {count} bölüm içe aktarıldı")
    print(f"{link_topics(catalog_conn, kitaplar_conn)} konu bağlantısı oluşturuldu")
    print(f"{link_sira_events(catalog_conn, kitaplar_conn)} olay bağlantısı oluşturuldu")


if __name__ == "__main__":
    main()

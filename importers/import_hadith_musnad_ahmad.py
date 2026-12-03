"""Imports Müsned-i Ahmed b. Hanbel straight from its OpenITI mARkdown text
into the same hadis.db schema import_hadith.py's hadith-api source uses
(spec §2.3's "Diğer" list) -- OpenITI has this book but fawazahmed0's API
does not.

Format verified against the real file before writing this parser (Şuayb
el-Arnaût / Âdil Mürşid edition, OpenITI id Shamela0025794, 9.3 MB,
145,927 lines):

    "### |"    a top-level super-group heading (e.g. "Müsned of the Ten
               Promised Paradise") -- only 13 of these; informational only,
               not used as a section on its own
    "### ||"   a per-narrator/companion section (1,314 of these) -- this is
               the level used for most of this book's hadith_sections rows
    "### |||"  a rare (12 occurrences) narrower split inside a "### ||"
               group that covers more than one narrator (e.g. the opening
               "Müsned of the Rightly-Guided Caliphs" group splits into one
               "### |||" per caliph) -- treated the same as "### ||", so it
               becomes its own, more specific section rather than being
               folded into the broader group label
    "# N - "   start of hadith number N; the isnad + matn continue across
               further "# " paragraph lines and "~~" wrapped lines, same
               convention as import_tafsir_openiti.py
    "PageVnnPnnn" / "msNNN"  digitization pagination artifacts, stripped
                             like the rest of this project's OpenITI imports

Hadith numbers run 1..27647 (matching this edition's own well-known
numbering) but are not perfectly consecutive -- 551 numbers never appear at
all in the source. Every matched entry starts with a genuine isnad opening
("حدثنا"/"أخبرنا"/...), so these are real gaps in the edition's own
numbering (editorially merged near-duplicate narrations), not a parsing
miss; import_book() reports the count found rather than assuming 27647.
"""

import re

import requests

from common import RAW_DIR, open_db
from import_quran_text import normalize_arabic

SOURCE_URL = (
    "https://raw.githubusercontent.com/OpenITI/0250AH/master/data/0241IbnHanbal/"
    "0241IbnHanbal.Musnad/0241IbnHanbal.Musnad.Shamela0025794-ara1.mARkdown"
)
CACHE_PATH = RAW_DIR / "hadith_openiti" / "musnad-ahmad.mARkdown"
BOOK_ID = "musnad-ahmad"
BOOK_TITLE = "Müsned-i Ahmed"
BOOK_AUTHOR = "Ahmed b. Hanbel"
BOOK_DEATH_YEAR_HIJRI = 241

_PAGE_RE = re.compile(r"PageV\d+P\d+")
_MS_RE = re.compile(r"\bms\d+\b")
_HEADER_RE = re.compile(r"^### (\|+)\s*(.*)$")
_HADITH_RE = re.compile(r"^# (\d+)\s*-\s*(.*)$")


def _clean(text: str) -> str:
    text = _PAGE_RE.sub("", text)
    text = _MS_RE.sub("", text)
    return re.sub(r"\s+", " ", text).strip()


def parse_entries(raw_text: str) -> list[dict]:
    """Returns [{"section_name", "hadith_number", "text"}, ...] in source order."""
    entries: list[dict] = []
    current_section: str | None = None
    current: dict | None = None

    def flush() -> None:
        nonlocal current
        if current is not None:
            text = _clean(" ".join(current["lines"]))
            if text:
                entries.append(
                    {
                        "section_name": current_section or "Bilinmeyen bölüm",
                        "hadith_number": current["number"],
                        "text": text,
                    }
                )
        current = None

    for raw_line in raw_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        header = _HEADER_RE.match(line)
        if header:
            pipes, name = header.group(1), header.group(2)
            if len(pipes) == 1:
                continue  # top-level super-group, informational only
            flush()
            current_section = _clean(name)
            continue
        m = _HADITH_RE.match(line)
        if m:
            flush()
            current = {"number": int(m.group(1)), "lines": [m.group(2)]}
            continue
        if current is not None and (line.startswith("# ") or line.startswith("~~")):
            current["lines"].append(line[2:])
    flush()
    return entries


def group_sections(entries: list[dict]) -> list[dict]:
    """Groups consecutive same-section entries -- safe because parse_entries
    only changes current_section at a "### ||" boundary, so entries for one
    section are never split apart by entries from another."""
    sections: list[dict] = []
    current: dict | None = None
    for entry in entries:
        if current is None or entry["section_name"] != current["name"]:
            current = {"name": entry["section_name"], "entries": []}
            sections.append(current)
        current["entries"].append(entry)
    return sections


def fetch_raw_text() -> str:
    if CACHE_PATH.exists():
        return CACHE_PATH.read_text(encoding="utf-8")
    resp = requests.get(SOURCE_URL, timeout=120)
    resp.raise_for_status()
    CACHE_PATH.parent.mkdir(parents=True, exist_ok=True)
    CACHE_PATH.write_text(resp.text, encoding="utf-8")
    return resp.text


def import_book(conn, entries: list[dict]) -> tuple[int, list[int]]:
    """Returns (imported_count, duplicate_hadith_numbers). A handful of
    hadith numbers (7 in the real book, verified genuinely different isnad
    chains, not a parsing artifact -- the source itself reuses the number
    for a closely related variant narration) collide with hadiths(book_id,
    hadith_number)'s primary key; the first occurrence is kept and later
    ones are skipped and reported here rather than silently overwritten by
    INSERT OR REPLACE."""
    conn.execute("DELETE FROM hadiths WHERE book_id = ?", (BOOK_ID,))
    conn.execute("DELETE FROM hadiths_fts WHERE book_id = ?", (BOOK_ID,))
    conn.execute("DELETE FROM hadiths_tr_fts WHERE book_id = ?", (BOOK_ID,))
    conn.execute("DELETE FROM hadith_sections WHERE book_id = ?", (BOOK_ID,))

    seen_numbers: set[int] = set()
    duplicate_numbers: list[int] = []
    imported = 0

    for section_number, section in enumerate(group_sections(entries), start=1):
        numbers = [e["hadith_number"] for e in section["entries"]]
        conn.execute(
            """INSERT INTO hadith_sections (book_id, section_number, name, hadith_first, hadith_last)
               VALUES (?, ?, ?, ?, ?)""",
            (BOOK_ID, section_number, section["name"], min(numbers), max(numbers)),
        )
        for entry in section["entries"]:
            if entry["hadith_number"] in seen_numbers:
                duplicate_numbers.append(entry["hadith_number"])
                continue
            seen_numbers.add(entry["hadith_number"])
            imported += 1
            conn.execute(
                """INSERT INTO hadiths (book_id, hadith_number, section_number, text_ar)
                   VALUES (?, ?, ?, ?)""",
                (BOOK_ID, entry["hadith_number"], section_number, entry["text"]),
            )
            conn.execute(
                "INSERT INTO hadiths_fts (book_id, hadith_number, text_normalized) VALUES (?, ?, ?)",
                (BOOK_ID, entry["hadith_number"], normalize_arabic(entry["text"])),
            )

    conn.execute(
        """INSERT OR REPLACE INTO hadith_books (id, title, author, death_year_hijri, total_hadiths)
           VALUES (?, ?, ?, ?, ?)""",
        (BOOK_ID, BOOK_TITLE, BOOK_AUTHOR, BOOK_DEATH_YEAR_HIJRI, imported),
    )
    conn.execute(
        """UPDATE hadith_books SET source_url = ?, source_name = ?, edition_label = ?, license_note = ?
           WHERE id = ?""",
        (SOURCE_URL, "OpenITI / Shamela0025794", "Şuayb el-Arnaût / Âdil Mürşid neşri", "Dijitalleştirme için açık yeniden dağıtım lisansı doğrulanmadı.", BOOK_ID),
    )
    conn.commit()
    return imported, duplicate_numbers


def main() -> None:
    conn = open_db("hadis")
    entries = parse_entries(fetch_raw_text())
    imported, duplicates = import_book(conn, entries)
    print(f"{BOOK_TITLE}: {imported} hadis içe aktarıldı ({len(group_sections(entries))} bölüm/ravi)")
    if duplicates:
        print(f"  UYARI: {len(duplicates)} hadis numarası kaynakta tekrar ediyordu, ilk geçtiği yer tutuldu: {duplicates}")


if __name__ == "__main__":
    main()

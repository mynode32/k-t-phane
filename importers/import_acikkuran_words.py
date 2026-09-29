"""Imports acikkuran.com's per-word Turkish meanings into lugat.db.

Each cached page (download_acikkuran_words.py) has a "## Kelimeler" section
with a Markdown table, one row per Quran word in reading order, e.g.:

    | # | kelime | anlam | kök |
    |---|---|---|---|
    | 1 | بِسْمِ — bismi | adıyla | سمو — Sin-Mim-Vav |
    | 2 | ٱللَّهِ — llahi | Allah'ın | — |

This is a real Turkish dictionary meaning per word, already aligned to the
ayah -- unlike the AI-guess translation this replaces (see ROADMAP's Faz 4
notes on qwen3:14b being unreliable for this), no root-to-dictionary lookup
is needed: the site did that alignment itself.

Row numbering is verified against word_morphology's own word_position count
per ayah (the Quranic Arabic Corpus, independent of any display-text
whitespace quirks) rather than assumed to match; a mismatch is logged, not
silently trusted, but the row is still imported (best-effort, same policy
as the rest of this project's importers -- a partially-aligned real source
beats no source, and the mismatch is visible in the import summary).
"""

import re

from common import open_db
from download_acikkuran_words import fetch_page, get_ayah_counts

_ROW_RE = re.compile(r"^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|$")


def parse_word_row(line: str) -> dict | None:
    m = _ROW_RE.match(line.strip())
    if not m:
        return None
    position, kelime, anlam, _kok = m.groups()
    word_ar = kelime.split(" — ", 1)[0].strip()
    meaning = anlam.strip()
    return {
        "word_position": int(position),
        "text_ar": word_ar,
        "meaning_tr": None if meaning in ("", "—") else meaning,
    }


def parse_word_table(markdown: str) -> list[dict]:
    if "## Kelimeler" not in markdown:
        return []
    rows: list[dict] = []
    for line in markdown.split("## Kelimeler", 1)[1].splitlines():
        line = line.strip()
        if not line.startswith("|"):
            if rows:
                break
            continue
        row = parse_word_row(line)
        if row:
            rows.append(row)
    return rows


def expected_word_count(lugat_conn, surah: int, ayah: int) -> int | None:
    row = lugat_conn.execute(
        "SELECT MAX(word_position) FROM word_morphology WHERE surah = ? AND ayah = ?", (surah, ayah)
    ).fetchone()
    return row[0] if row and row[0] is not None else None


def import_words(lugat_conn, ayah_counts: dict[int, int], fetch=fetch_page) -> tuple[int, int]:
    """Returns (imported_row_count, ayah_count_with_a_word_count_mismatch)."""
    lugat_conn.execute("DELETE FROM word_translations_tr")
    imported = 0
    mismatched = 0
    for surah, count in ayah_counts.items():
        for ayah in range(1, count + 1):
            rows = parse_word_table(fetch(surah, ayah))
            if not rows:
                print(f"  UYARI: {surah}:{ayah} kelime tablosu bulunamadı, atlandı")
                continue
            expected = expected_word_count(lugat_conn, surah, ayah)
            if expected is not None and len(rows) != expected:
                mismatched += 1
                print(
                    f"  UYARI: {surah}:{ayah} kelime sayısı uyuşmuyor "
                    f"(Açık Kuran={len(rows)}, morfoloji={expected}), yine de içe aktarılıyor"
                )
            for row in rows:
                lugat_conn.execute(
                    """INSERT OR REPLACE INTO word_translations_tr
                       (surah, ayah, word_position, text_ar, meaning_tr)
                       VALUES (?, ?, ?, ?, ?)""",
                    (surah, ayah, row["word_position"], row["text_ar"], row["meaning_tr"]),
                )
                imported += 1
        lugat_conn.commit()
    return imported, mismatched


def main() -> None:
    conn = open_db("lugat")
    ayah_counts = get_ayah_counts()
    imported, mismatched = import_words(conn, ayah_counts)
    print(f"{imported} kelime anlamı içe aktarıldı, {mismatched} ayette kelime sayısı uyuşmazlığı görüldü")


if __name__ == "__main__":
    main()

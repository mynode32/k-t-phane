"""Read-only integrity audit and explicit versioned repair tool for tefsir.db & quran.db.

Usage:
  python importers/fix_tafsir_meal_integrity.py --audit   # Read-only streaming audit (default)
  python importers/fix_tafsir_meal_integrity.py --apply   # Apply verified repairs + before/after report
"""
from __future__ import annotations

import argparse
import os
import re
import sqlite3
from pathlib import Path

from import_meals import populate_meal_combined_ranges

BAK_RE = re.compile(r"\bbak\s*:\s*(\d{1,3})\b", re.IGNORECASE)
EDITORIAL_PREFIX_RE = re.compile(r"^\(\d+[–-]\d+\.\s*âyetler ortak meali\)\s*", re.IGNORECASE)


def parse_bak_target(text: str) -> int | None:
    trimmed = text.strip()
    if not trimmed or len(trimmed) > 180:
        return None
    m = BAK_RE.search(trimmed)
    if not m:
        return None
    n = int(m.group(1))
    return n if n > 0 else None


def audit_tefsir_db_streaming(db_path: Path) -> dict[str, int]:
    """Stream per-(source_id, surah) so 3.3 GB tefsir.db is never loaded into RAM at once."""
    if not db_path.exists():
        return {"missing": 1}
    conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=15.0)
    groups = conn.execute(
        "SELECT DISTINCT source_id, surah FROM tafsir_entries ORDER BY source_id, surah"
    ).fetchall()

    self_loops = 0
    broken_chains = 0
    overlaps = 0
    empty_texts = 0
    total_rows = 0

    for sid, surah in groups:
        # Read only length + prefix needed for bak: detection (never hold full commentary text in memory!)
        items = conn.execute(
            """
            SELECT ayah_from, ayah_to, length(trim(text)) AS clean_len,
                   CASE WHEN length(text) <= 200 THEN text ELSE '' END AS short_text
            FROM tafsir_entries
            WHERE source_id = ? AND surah = ?
            ORDER BY ayah_from ASC, ayah_to ASC
            """,
            (sid, surah),
        ).fetchall()
        total_rows += len(items)

        prev_to = -1
        for af, at, clean_len, _ in items:
            if not clean_len:
                empty_texts += 1
            if af <= prev_to:
                overlaps += 1
            if at > prev_to:
                prev_to = at

        def find_entry(ayah: int) -> tuple[int, int, int, str] | None:
            for item in items:
                if item[0] <= ayah <= item[1]:
                    return item
            return None

        for af, _at, _len, short_text in items:
            target = parse_bak_target(short_text)
            if target is None:
                continue
            if target == af:
                self_loops += 1
                continue
            visited = {af}
            cur_target = target
            resolved = False
            for _ in range(6):
                if cur_target in visited:
                    break
                visited.add(cur_target)
                nxt = find_entry(cur_target)
                if nxt is None:
                    break
                nxt_bak = parse_bak_target(nxt[3])
                if nxt_bak is None:
                    resolved = True
                    break
                cur_target = nxt_bak
            if not resolved:
                broken_chains += 1

    conn.close()
    return {
        "total_rows": total_rows,
        "empty_texts": empty_texts,
        "self_loops": self_loops,
        "broken_chains": broken_chains,
        "overlaps": overlaps,
    }


def audit_quran_meals(db_path: Path) -> dict[str, int]:
    if not db_path.exists():
        return {"missing": 1}
    conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=15.0)
    total_meals = conn.execute("SELECT COUNT(*) FROM meal_entries").fetchone()[0]
    editorial_polluted = conn.execute(
        "SELECT COUNT(*) FROM meal_entries WHERE text LIKE '%âyetler ortak meali)%'"
    ).fetchone()[0]
    has_ranges_table = conn.execute(
        "SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='meal_combined_ranges'"
    ).fetchone()[0]
    range_rows = (
        conn.execute("SELECT COUNT(*) FROM meal_combined_ranges").fetchone()[0]
        if has_ranges_table
        else 0
    )
    conn.close()
    return {
        "total_meals": total_meals,
        "editorial_polluted_texts": editorial_polluted,
        "combined_range_rows": range_rows,
    }


def apply_tefsir_fixes(db_path: Path) -> dict[str, int]:
    if not db_path.exists():
        return {"skipped": 1}
    conn = sqlite3.connect(str(db_path), timeout=15.0)
    cur = conn.cursor()
    stats = {"beydavi_82_17": 0, "razi_16_101": 0, "qummi_54_44": 0}

    cur.execute(
        """
        UPDATE tafsir_entries
        SET text = REPLACE(text, 'bak:17', 'bak:18')
        WHERE source_id = 'tr-tefsir-beydavi'
          AND surah = 82 AND ayah_from = 17 AND ayah_to = 17
          AND text LIKE '%bak:17%'
        """
    )
    stats["beydavi_82_17"] = cur.rowcount

    cur.execute(
        """
        UPDATE tafsir_entries
        SET text = REPLACE(text, 'bak:53', 'bak:102')
        WHERE source_id = 'tr-tefsir-fahreddin-razi'
          AND surah = 16 AND ayah_from = 101 AND ayah_to = 101
          AND text LIKE '%bak:53%'
        """
    )
    stats["razi_16_101"] = cur.rowcount

    cur.execute(
        """
        UPDATE tafsir_entries
        SET ayah_to = 45
        WHERE source_id = 'tafsir-al-qummi'
          AND surah = 54 AND ayah_from = 44 AND ayah_to = 54
        """
    )
    stats["qummi_54_44"] = cur.rowcount

    conn.commit()
    try:
        conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    except sqlite3.Error:
        pass
    conn.close()
    return stats


def apply_quran_meal_fixes(db_path: Path) -> dict[str, int]:
    if not db_path.exists():
        return {"skipped": 1}
    conn = sqlite3.connect(str(db_path), timeout=15.0)
    cur = conn.cursor()
    stats = {"stripped_editorial_prefixes": 0, "diyanet_edition_updated": 0, "combined_range_rows": 0}

    # 1. Strip any inline editorial prefix so meal_entries.text stays 100% pure source text
    polluted = cur.execute(
        "SELECT source_id, surah, ayah, text FROM meal_entries WHERE text LIKE '%âyetler ortak meali)%'"
    ).fetchall()
    for sid, surah, ayah, txt in polluted:
        cleaned = EDITORIAL_PREFIX_RE.sub("", txt).strip()
        if cleaned != txt:
            cur.execute(
                "UPDATE meal_entries SET text = ? WHERE source_id = ? AND surah = ? AND ayah = ?",
                (cleaned, sid, surah, ayah),
            )
            stats["stripped_editorial_prefixes"] += 1

    # 2. Explicitly identify the Diyanet edition in meal_sources (Eski Diyanet Baskisi)
    cur.execute(
        """
        UPDATE meal_sources
        SET title = 'Kur’an-ı Kerim Meali (Eski Diyanet Baskısı)',
            license_note = 'Eski Diyanet İşleri Başkanlığı meali baskısı (güncel 2011+ Diyanet baskısından farklı gruplamalar içerebilir). Kişisel kullanım; uygulamayı dağıtmadan önce izin doğrulanmalı.'
        WHERE id = 'diyanet'
        """
    )
    stats["diyanet_edition_updated"] = cur.rowcount

    # 3. Populate structured meal_combined_ranges table for all meal sources
    source_ids = [r[0] for r in cur.execute("SELECT id FROM meal_sources").fetchall()]
    total_ranges = 0
    for sid in source_ids:
        total_ranges += populate_meal_combined_ranges(conn, sid)
    stats["combined_range_rows"] = total_ranges

    conn.commit()
    try:
        conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    except sqlite3.Error:
        pass
    conn.close()
    return stats


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit or repair tefsir & meal integrity.")
    parser.add_argument("--apply", action="store_true", help="Apply verified repairs (default is read-only --audit).")
    parser.add_argument("--audit", action="store_true", help="Run read-only streaming audit.")
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    appdata = Path(os.environ.get("APPDATA", "")) / "kutuphanem" / "data" / "library"
    android_assets = root / "app" / "android" / "app" / "src" / "main" / "assets" / "library"
    targets = [
        ("workspace", root / "data" / "library"),
        ("appdata", appdata),
        ("android_assets", android_assets),
    ]

    if args.apply:
        print("=== BEFORE AUDIT (workspace) ===")
        print("  tefsir:", audit_tefsir_db_streaming(root / "data" / "library" / "tefsir.db"))
        print("  quran :", audit_quran_meals(root / "data" / "library" / "quran.db"))

        for label, folder in targets:
            print(f"\n=== APPLY: {label} ({folder}) ===")
            print("  tefsir:", apply_tefsir_fixes(folder / "tefsir.db"))
            print("  quran :", apply_quran_meal_fixes(folder / "quran.db"))

    print("\n=== AFTER / READ-ONLY STREAMING AUDIT (workspace) ===")
    print("  tefsir:", audit_tefsir_db_streaming(root / "data" / "library" / "tefsir.db"))
    print("  quran :", audit_quran_meals(root / "data" / "library" / "quran.db"))


if __name__ == "__main__":
    main()

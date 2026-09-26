"""Faz 5, step 1 of KUTUPHANEM_PROJE.md §2.2's "otomatik keşif" method:

    "OpenITI ve Şâmile katalog bilgisinden 'tefsir' türündeki tüm eserleri
    listeleyen bir betik yazılır."

This script only discovers and lists candidates — it does not download any
book text and does not touch catalog.yaml. Per §2.2 step 3, tag suggestions
here are a starting point for a human to check and correct, not a finished
catalog entry, so the output is a plain review CSV, not a committed catalog.

Downloading the actual text of a candidate and segmenting it into per-ayah
entries (§2.2 step 4, needed for anything that isn't already ayah-aligned)
is real, separate follow-up work — this script's job stops at "here is
what exists and where," which is itself the useful, safely automatable part.
"""

import csv
import io
from pathlib import Path

import requests

from common import DATA_DIR

METADATA_URL = "https://raw.githubusercontent.com/OpenITI/RELEASE/master/metadata/OpenITI_metadata_2025-1-9.tsv"
OUTPUT_PATH = DATA_DIR / "seed" / "openiti_tafsir_candidates.csv"


def fetch_metadata_rows() -> list[dict]:
    resp = requests.get(METADATA_URL, timeout=120)
    resp.raise_for_status()
    return list(csv.DictReader(io.StringIO(resp.text), delimiter="\t"))


def is_tafsir_row(row: dict) -> bool:
    """A row counts as a tafsir candidate if 'tafsir' appears in its tags or
    Latin title — OpenITI's tags mix several external cataloguing schemes
    (GAL, JK, ShamAY, ...) with no single canonical genre field, so text
    matching across both is the actual usable signal, not a single column."""
    haystack = f"{row.get('tags', '')} {row.get('title_lat', '')}".lower()
    return "tafsir" in haystack


def book_key(row: dict) -> str:
    """The folder two levels up from the versioned file is one book; every
    row sharing it is a different digitized edition of the same text."""
    parts = row.get("local_path", "").split("/")
    return "/".join(parts[:3]) if len(parts) >= 3 else row.get("local_path", "")


def dedupe_best_edition(rows: list[dict]) -> list[dict]:
    """Per book, prefer a 'pri' (primary) edition, then the longest one —
    OpenITI catalogs the same classical text multiple times from different
    digitization projects (Shamela, JK, ShamAY, ...) with uneven quality."""
    best: dict[str, dict] = {}
    for row in rows:
        key = book_key(row)
        current = best.get(key)
        if current is None:
            best[key] = row
            continue
        row_is_pri = row.get("status") == "pri"
        current_is_pri = current.get("status") == "pri"
        if row_is_pri and not current_is_pri:
            best[key] = row
        elif row_is_pri == current_is_pri and _safe_int(row.get("tok_length")) > _safe_int(
            current.get("tok_length")
        ):
            best[key] = row
    return list(best.values())


def _safe_int(value: str | None) -> int:
    try:
        return int(value or 0)
    except ValueError:
        return 0


def main() -> None:
    rows = fetch_metadata_rows()
    tafsir_rows = [r for r in rows if is_tafsir_row(r)]
    deduped = dedupe_best_edition(tafsir_rows)
    deduped.sort(key=lambda r: _safe_int(r.get("date")))

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(
            ["openiti_id", "author_lat", "author_ar", "title_lat", "title_ar", "death_year_hijri_approx", "tok_length", "local_path", "tags"]
        )
        for row in deduped:
            writer.writerow(
                [
                    row.get("id", ""),
                    row.get("author_lat", ""),
                    row.get("author_ar", ""),
                    row.get("title_lat", ""),
                    row.get("title_ar", ""),
                    row.get("date", ""),
                    row.get("tok_length", ""),
                    row.get("local_path", ""),
                    row.get("tags", ""),
                ]
            )

    print(f"{len(rows)} eser tarandı, {len(tafsir_rows)} tefsir adayı bulundu, {len(deduped)} tekil eser olarak listelendi")
    print(f"İnceleme dosyası: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()

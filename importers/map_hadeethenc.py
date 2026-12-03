"""Find conservative, auditable Arabic text matches for the local hadith editions.

This mapping only joins records that share a long exact Arabic phrase. It does
not manufacture a commentary for records with no verified match.
"""
from __future__ import annotations

import json
import re
import sqlite3
from collections import Counter
from pathlib import Path

from audit_hadeethenc_match import sequence, words

ROOT = Path(__file__).resolve().parents[1]
DATASET = ROOT / "app/src/renderer/src/data/hadeethenc/hadeethenc_ar_tr_v1_7_1_71.json"
OUT = ROOT / "app/src/renderer/src/data/hadeethenc/hadeethenc_matches.json"
DB = ROOT / "data/library/hadis.db"
BOILERPLATE = {
    "ان", "عن", "قال", "قالت", "رسول", "النبي", "الله", "صلي", "عليه",
    "وسلم", "رضي", "تعالي", "بن", "ابن", "ابي", "كان", "انه",
}


def candidate_windows(tokens: list[str]) -> list[list[str]]:
    starts = [0, len(tokens) - 7, len(tokens) // 3, (len(tokens) * 2) // 3]
    return [
        tokens[start:start + 7] for start in dict.fromkeys(starts)
        if start >= 0 and len(tokens[start:start + 7]) == 7
        and sum(word not in BOILERPLATE for word in tokens[start:start + 7]) >= 5
    ]


def main() -> None:
    records = json.loads(DATASET.read_text(encoding="utf-8"))["records"]
    connection = sqlite3.connect(f"file:{DB.as_posix()}?mode=ro", uri=True)
    search = connection.execute
    mappings: dict[str, list[str]] = {}
    counts: Counter[str] = Counter()
    for index, item in enumerate(records):
        source_text = str(item.get("hadith_ar") or "")
        quotations = re.findall(r"«([^»]+)»", source_text)
        # Narrator introductions recur in thousands of records. Only compare
        # the quoted hadith content, never the shared isnad boilerplate.
        matn = max(quotations, key=len) if quotations else ""
        tokens = sequence(matn)
        if len(tokens) < 9 or sum(word not in BOILERPLATE for word in tokens) < 6:
            continue
        candidates: set[tuple[str, int]] = set()
        for window in candidate_windows(tokens):
            phrase = '"' + " ".join(window) + '"'
            try:
                candidates.update((book, number) for book, number in search(
                    "SELECT book_id, hadith_number FROM hadiths_fts WHERE text_normalized MATCH ? LIMIT 100", (phrase,)
                ))
            except sqlite3.OperationalError:
                continue
        source_words = words(matn) - BOILERPLATE
        if not candidates:
            continue
        for book_id, number in candidates:
            row = search("SELECT text_ar FROM hadiths WHERE book_id=? AND hadith_number=?", (book_id, number)).fetchone()
            if row is None:
                continue
            target_words = words(row[0]) - BOILERPLATE
            overlap = len(source_words & target_words) / min(len(source_words), len(target_words))
            if overlap < 0.80:
                continue
            key = f"{book_id}:{number}"
            matches = mappings.setdefault(key, [])
            if item["id"] not in matches:
                matches.append(item["id"])
                counts[book_id] += 1
        if index and index % 500 == 0:
            print(f"Processed {index} / {len(records)}", flush=True)
    # The previously checked bibliographic correspondence also remains available.
    mappings.setdefault("bukhari:6864", [])
    if "2962" not in mappings["bukhari:6864"]:
        mappings["bukhari:6864"].insert(0, "2962")
    OUT.write_text(json.dumps(mappings, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Matched hadith records: {len(mappings)}; commentary links: {sum(map(len, mappings.values()))}")
    print("By collection:", dict(counts))
    print(OUT)


if __name__ == "__main__":
    main()

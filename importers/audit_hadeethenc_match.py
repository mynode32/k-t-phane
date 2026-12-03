"""Quickly audit source-text matching between HadeethEnc and the local hadith DB."""
from __future__ import annotations

import json
import re
import sqlite3
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def words(value: str) -> set[str]:
    value = unicodedata.normalize("NFKD", value)
    value = re.sub(r"[\u064B-\u065F\u0670\u06D6-\u06ED]", "", value)
    value = re.sub(r"[أإآٱ]", "ا", value).replace("ى", "ي").replace("ة", "ه")
    return set(re.findall(r"[\u0621-\u064A]{2,}", value))


def sequence(value: str) -> list[str]:
    normalized = unicodedata.normalize("NFKD", value)
    normalized = re.sub(r"[\u064B-\u065F\u0670\u06D6-\u06ED]", "", normalized)
    normalized = re.sub(r"[أإآٱ]", "ا", normalized).replace("ى", "ي").replace("ة", "ه")
    return re.findall(r"[\u0621-\u064A]{2,}", normalized)


def score(query: list[str], candidate: list[str]) -> float:
    prev = [0] * (len(candidate) + 1)
    longest = 0
    for left in query:
        row = [0] * (len(candidate) + 1)
        for index, right in enumerate(candidate, 1):
            if left == right:
                row[index] = prev[index - 1] + 1
                longest = max(longest, row[index])
        prev = row
    return longest / min(len(query), len(candidate)) if min(len(query), len(candidate)) else 0


def main() -> None:
    source = json.loads((ROOT / "app/src/renderer/src/data/hadeethenc/hadeethenc_ar_tr_v1_7_1_71.json").read_text(encoding="utf-8"))
    db = sqlite3.connect(ROOT / "data/library/hadis.db")
    samples = db.execute("SELECT book_id,hadith_number,text_ar FROM hadiths WHERE book_id='bukhari' AND hadith_number IN (6864,1,2)").fetchall()
    for book_id, number, text_ar in samples:
        query = sequence(text_ar)
        ranked = []
        for item in source["records"]:
            candidate = sequence(item.get("hadith_ar") or "")
            if len(candidate) < 9 or len(query) < 9:
                continue
            matched_score = score(query, candidate)
            ranked.append((matched_score, item["id"], item.get("title_tr")))
        print(book_id, number, sorted(ranked, reverse=True)[:5])


if __name__ == "__main__":
    main()

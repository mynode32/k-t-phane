import re

import requests

from common import open_db

UTHMANI_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranuthmanihaf.json"
SIMPLE_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quransimple.json"

_DIACRITICS = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭ]")
_DIRECTIONAL_MARKS = re.compile("[‎‏؜]")
_TATWEEL = "ـ"
_ALIF_VARIANTS = re.compile(r"[إأآٱ]")


def normalize_arabic(text: str) -> str:
    # keep in sync with app/src/main/db/arabicNormalize.ts
    text = _DIACRITICS.sub("", text)
    text = _DIRECTIONAL_MARKS.sub("", text)
    text = text.replace(_TATWEEL, "")
    text = _ALIF_VARIANTS.sub("ا", text)
    text = text.replace("ى", "ي").replace("ة", "ه")
    return text.strip()


def fetch_edition(url: str) -> dict[tuple[int, int], str]:
    resp = requests.get(url, timeout=60)
    resp.raise_for_status()
    return {(v["chapter"], v["verse"]): v["text"] for v in resp.json()["quran"]}


def main() -> None:
    conn = open_db("quran")
    uthmani = fetch_edition(UTHMANI_URL)
    simple = fetch_edition(SIMPLE_URL)
    # ayahs_fts has no primary key, and a per-row delete on its UNINDEXED
    # columns is a full-table scan that gets slower as it grows; a full
    # rebuild is cheap since this loop repopulates every ayah anyway.
    conn.execute("DELETE FROM ayahs_fts")
    for (surah, ayah), text_uthmani in uthmani.items():
        text_simple = simple.get((surah, ayah), text_uthmani)
        # Indexed from text_simple, not text_uthmani: the Uthmani (rasm)
        # edition embeds font-specific marks and even literal spaces inside
        # words that make search miss real hits (e.g. "hüdâ" in 2:2).
        normalized = normalize_arabic(text_simple)
        conn.execute(
            """INSERT OR REPLACE INTO ayahs (surah, ayah, text_uthmani, text_simple, text_normalized)
               VALUES (?, ?, ?, ?, ?)""",
            (surah, ayah, text_uthmani, text_simple, normalized),
        )
        conn.execute(
            "INSERT INTO ayahs_fts (surah, ayah, text_normalized) VALUES (?, ?, ?)",
            (surah, ayah, normalized),
        )
    conn.commit()
    print(f"{len(uthmani)} ayet içe aktarıldı")


if __name__ == "__main__":
    main()

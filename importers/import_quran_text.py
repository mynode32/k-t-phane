import re
import xml.etree.ElementTree as ET

import requests

from common import open_db

DOWNLOAD_URL = "https://tanzil.net/pub/download/index.php"
METADATA_URL = "https://tanzil.net/res/text/metadata/quran-data.xml"
UTHMANI_URL = f"{DOWNLOAD_URL}?quranType=uthmani&outType=txt-2&agree=true&marks=true&sajdah=true&tatweel=true"
SIMPLE_URL = f"{DOWNLOAD_URL}?quranType=simple-clean&outType=txt-2&agree=true"

_DIACRITICS = re.compile(r"[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e8\u06ea-\u06ed]")
_DIRECTIONAL_MARKS = re.compile("[\u200e\u200f\ufeff]")
_TATWEEL = "\u0640"
_ALIF_VARIANTS = re.compile(r"[\u0625\u0623\u0622\u0671]")


def normalize_arabic(text: str) -> str:
    # Keep in sync with app/src/main/db/arabicNormalize.ts. This is only for
    # search indexes; the displayed Tanzil text is stored verbatim.
    text = _DIACRITICS.sub("", text)
    text = _DIRECTIONAL_MARKS.sub("", text)
    text = text.replace(_TATWEEL, "")
    text = _ALIF_VARIANTS.sub("\u0627", text)
    text = text.replace("\u0649", "\u064a").replace("\u0629", "\u0647")
    return text.strip()


def fetch_edition(url: str) -> dict[tuple[int, int], str]:
    """Read either the legacy flat JSON format or Tanzil's surah|ayah|text file."""
    resp = requests.get(url, timeout=120)
    resp.raise_for_status()
    try:
        payload = resp.json()
    except ValueError:
        payload = None
    if payload is not None:
        return {(v["chapter"], v["verse"]): v["text"] for v in payload["quran"]}
    result: dict[tuple[int, int], str] = {}
    for line in resp.content.decode("utf-8-sig").splitlines():
        parts = line.split("|", 2)
        if len(parts) != 3:
            continue
        surah, ayah, text = parts
        result[(int(surah), int(ayah))] = text
    return result


def _location_markers(root: ET.Element, section: str, item_tag: str) -> dict[tuple[int, int], int]:
    parent = root.find(section)
    if parent is None:
        return {}
    return {
        (int(item.attrib["sura"]), int(item.attrib["aya"])): int(item.attrib["index"])
        for item in parent.findall(item_tag)
    }


def build_locations(xml_data: bytes, verse_counts: dict[int, int]) -> list[tuple[int, int, int, int, int, int, str | None]]:
    root = ET.fromstring(xml_data)
    juz_starts = _location_markers(root, "juzs", "juz")
    hizb_starts = _location_markers(root, "hizbs", "quarter")
    page_starts = _location_markers(root, "pages", "page")
    ruku_starts = _location_markers(root, "rukus", "ruku")
    sajdas_parent = root.find("sajdas")
    sajdas = {
        (int(item.attrib["sura"]), int(item.attrib["aya"])): item.attrib.get("type", "")
        for item in (sajdas_parent.findall("sajda") if sajdas_parent is not None else [])
    }

    current_juz = current_hizb = current_page = current_ruku = 1
    rows = []
    for surah in sorted(verse_counts):
        for ayah in range(1, verse_counts[surah] + 1):
            key = (surah, ayah)
            current_juz = juz_starts.get(key, current_juz)
            current_hizb = hizb_starts.get(key, current_hizb)
            current_page = page_starts.get(key, current_page)
            current_ruku = ruku_starts.get(key, current_ruku)
            rows.append((surah, ayah, current_juz, current_hizb, current_page, current_ruku, sajdas.get(key)))
    return rows


def main() -> None:
    conn = open_db("quran")
    uthmani = fetch_edition(UTHMANI_URL)
    simple = fetch_edition(SIMPLE_URL)
    metadata_response = requests.get(METADATA_URL, timeout=60)
    metadata_response.raise_for_status()

    if len(uthmani) != 6236 or len(simple) != 6236 or uthmani.keys() != simple.keys():
        raise ValueError(f"Tanzil verse-count/source mismatch: uthmani={len(uthmani)}, simple={len(simple)}")

    # Keep the installed text byte-for-byte as supplied by Tanzil. Normalized
    # search text is separate and built only from the plain search edition.
    conn.execute("DELETE FROM ayahs_fts")
    for (surah, ayah), text_uthmani in uthmani.items():
        text_simple = simple[(surah, ayah)]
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

    verse_counts = {
        int(surah): max(ayah for (chapter, ayah) in uthmani if chapter == int(surah))
        for surah in {chapter for chapter, _ in uthmani}
    }
    locations = build_locations(metadata_response.content, verse_counts)
    conn.execute("DELETE FROM ayah_metadata")
    conn.executemany(
        """INSERT INTO ayah_metadata (surah, ayah, juz, hizb_quarter, page, ruku, sajda_type)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        locations,
    )
    conn.commit()
    print(f"Imported {len(uthmani)} Tanzil verses and {len(locations)} location records")


if __name__ == "__main__":
    main()

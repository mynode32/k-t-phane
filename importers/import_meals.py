"""Import locally supplied Turkish meal JSON files.

This importer intentionally does not scrape an arbitrary web page.  Meal
texts are copyrighted editorial works, so each file carries its source URL
and usage note in a manifest.  Put one JSON file per source under
data/raw/meals/, then run `python import_meals.py`.

File format:
{
  "id": "elmalili-hamdi-yazir",
  "title": "Hak Dini Kur'an Dili - Meal",
  "translator": "Elmalılı Muhammed Hamdi Yazır",
  "origin_url": "https://...",
  "license_note": "Personal library copy; verify redistribution rights.",
  "ordering": 10,
  "verses": [{"surah": 1, "ayah": 1, "text": "..."}]
}
"""

import json
from pathlib import Path

from common import RAW_DIR, open_db

MEAL_DIR = RAW_DIR / "meals"
REQUIRED_SOURCE_IDS = {
    "elmalili-hamdi-yazir",
    "diyanet",
    "kuran-yolu",
    "omer-nasuhi-bilmen",
}


def load_meal(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    data["id"] = {"elmalili": "elmalili-hamdi-yazir"}.get(data.get("id"), data.get("id"))
    # HAEV's maintained mirror stores verses nested under surahs. Normalize
    # that shape here so the importer can consume both downloaded editions
    # and the small hand-curated format documented below.
    if "verses" not in data and "surahs" in data:
        data["verses"] = [
            {"surah": surah["id"], "ayah": verse["id"], "text": verse["translation"]}
            for surah in data["surahs"]
            for verse in surah["verses"]
        ]
    if isinstance(data.get("verses"), dict):
        data["verses"] = [
            {"surah": key.split(":", 1)[0], "ayah": key.split(":", 1)[1], "text": text}
            for key, text in data["verses"].items()
        ]
    if "origin_url" not in data:
        data["origin_url"] = data.get("source", "")
    if "license_note" not in data:
        data["license_note"] = data.get("license", "Usage terms supplied by the source")
    if data["id"] == "diyanet":
        if "eski" not in data.get("title", "").casefold():
            data["title"] = "Kur’an-ı Kerim Meali (Eski Diyanet Baskısı)"
        if not any(
            marker in data["license_note"].casefold() for marker in ("doğrulanmalı", "belirtilmedi", "yeniden dağıtım")
        ):
            data["license_note"] = (
                "Eski Diyanet İşleri Başkanlığı meali baskısı (güncel 2011+ Diyanet baskısından farklı gruplamalar içerebilir). "
                "Kişisel kullanım; uygulamayı dağıtmadan önce izin doğrulanmalı."
            )
    if "title" not in data:
        data["title"] = f"{data.get('translator', data['id'])} - Meal"
    if "ordering" not in data:
        data["ordering"] = {"elmalili": 10, "diyanet": 20, "kuran-yolu": 30, "omer-nasuhi-bilmen": 40}.get(data["id"], 99)
    required = {"id", "title", "translator", "origin_url", "license_note", "ordering", "verses"}
    missing = required - data.keys()
    if missing:
        raise ValueError(f"{path.name}: missing fields: {', '.join(sorted(missing))}")
    if data["id"] not in REQUIRED_SOURCE_IDS:
        raise ValueError(f"{path.name}: unsupported meal id {data['id']!r}")
    seen: set[tuple[int, int]] = set()
    for verse in data["verses"]:
        key = (int(verse["surah"]), int(verse["ayah"]))
        if key in seen:
            raise ValueError(f"{path.name}: invalid or duplicate verse {key}")
        if not str(verse["text"]).strip():
            continue
        seen.add(key)
    return data


KURAN_YOLU_COMBINED_ANCHORS: list[tuple[int, int, list[int]]] = [
    (50, 2, [3]),
    (51, 10, [11, 12]),
    (52, 19, [20]),
]


def ensure_meal_combined_ranges_table(conn) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS meal_combined_ranges (
          source_id TEXT NOT NULL,
          surah INTEGER NOT NULL,
          ayah INTEGER NOT NULL,
          ayah_from INTEGER NOT NULL,
          ayah_to INTEGER NOT NULL,
          PRIMARY KEY (source_id, surah, ayah)
        )
        """
    )


def populate_meal_combined_ranges(conn, source_id: str) -> int:
    ensure_meal_combined_ranges_table(conn)
    conn.execute("DELETE FROM meal_combined_ranges WHERE source_id = ?", (source_id,))

    # Fill authentic Kur'an Yolu combined-verse follower rows using pristine anchor text (no editorial prefix in text)
    if source_id == "kuran-yolu":
        for surah, anchor, followers in KURAN_YOLU_COMBINED_ANCHORS:
            row = conn.execute(
                "SELECT text FROM meal_entries WHERE source_id = ? AND surah = ? AND ayah = ?",
                (source_id, surah, anchor),
            ).fetchone()
            if not row or not row[0]:
                continue
            pristine = str(row[0]).strip()
            for follower in followers:
                exists = conn.execute(
                    "SELECT 1 FROM meal_entries WHERE source_id = ? AND surah = ? AND ayah = ?",
                    (source_id, surah, follower),
                ).fetchone()
                if not exists:
                    conn.execute(
                        "INSERT INTO meal_entries (source_id, surah, ayah, text) VALUES (?, ?, ?, ?)",
                        (source_id, surah, follower, pristine),
                    )

    # Detect every consecutive run of identical meal text within the same surah
    rows = conn.execute(
        "SELECT surah, ayah, text FROM meal_entries WHERE source_id = ? ORDER BY surah ASC, ayah ASC",
        (source_id,),
    ).fetchall()
    ranges_to_insert: list[tuple[str, int, int, int, int]] = []
    i = 0
    while i < len(rows):
        surah, ayah_start, text = rows[i]
        j = i
        while j + 1 < len(rows) and rows[j + 1][0] == surah and rows[j + 1][1] == rows[j][1] + 1 and rows[j + 1][2] == text:
            j += 1
        if j > i:
            ayah_end = rows[j][1]
            for k in range(i, j + 1):
                ranges_to_insert.append((source_id, surah, rows[k][1], ayah_start, ayah_end))
        i = j + 1

    if ranges_to_insert:
        conn.executemany(
            """INSERT OR REPLACE INTO meal_combined_ranges (source_id, surah, ayah, ayah_from, ayah_to)
               VALUES (?, ?, ?, ?, ?)""",
            ranges_to_insert,
        )
    return len(ranges_to_insert)


def import_meal(conn, data: dict) -> int:
    source_id = data["id"]
    conn.execute("DELETE FROM meal_entries WHERE source_id = ?", (source_id,))
    conn.execute("DELETE FROM meal_sources WHERE id = ?", (source_id,))
    conn.execute(
        """INSERT INTO meal_sources (id, title, translator, origin_url, license_note, ordering)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (source_id, data["title"], data["translator"], data["origin_url"], data["license_note"], data["ordering"]),
    )
    conn.executemany(
        "INSERT INTO meal_entries (source_id, surah, ayah, text) VALUES (?, ?, ?, ?)",
        [(source_id, int(v["surah"]), int(v["ayah"]), str(v["text"]).strip()) for v in data["verses"] if str(v["text"]).strip()],
    )
    populate_meal_combined_ranges(conn, source_id)
    return conn.execute("SELECT COUNT(*) FROM meal_entries WHERE source_id = ?", (source_id,)).fetchone()[0]


def main() -> None:
    if not MEAL_DIR.exists():
        raise SystemExit(f"Meal klasoru bulunamadi: {MEAL_DIR}")
    conn = open_db("quran")
    count = 0
    for path in sorted(MEAL_DIR.glob("*.json")):
        data = load_meal(path)
        count += import_meal(conn, data)
        print(f"{data['title']}: {len(data['verses'])} ayet")
    conn.commit()
    print(f"Toplam {count} meal kaydi ice aktarildi")


if __name__ == "__main__":
    main()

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
    if data["id"] == "diyanet" and not any(
        marker in data["license_note"].casefold() for marker in ("doğrulanmalı", "belirtilmedi", "yeniden dağıtım")
    ):
        data["license_note"] = (
            "Kaynak atıf bilgisi veriyor; yeniden dağıtım lisansı açıkça belirtilmemiş. "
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
    return sum(1 for v in data["verses"] if str(v["text"]).strip())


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

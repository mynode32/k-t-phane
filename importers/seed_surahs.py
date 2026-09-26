import json

from common import DATA_DIR, open_db

SEED_PATH = DATA_DIR / "seed" / "surahs.json"


def main() -> None:
    conn = open_db("quran")
    rows = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    for row in rows:
        conn.execute(
            """INSERT OR REPLACE INTO surahs (number, name_ar, name_tr, ayah_count, revelation_place)
               VALUES (?, ?, ?, ?, ?)""",
            (row["number"], row["name_ar"], row["name_tr"], row["ayah_count"], row["revelation_place"]),
        )
    conn.commit()
    print(f"{len(rows)} sure içe aktarıldı")


if __name__ == "__main__":
    main()

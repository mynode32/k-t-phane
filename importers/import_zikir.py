import requests

from common import open_db

BASE_URL = "https://raw.githubusercontent.com/deepclear92/noor/main/src/content/dalail"

# Delâilü'l-Hayrât'ın geleneksel 8 hizbi, haftanın günlerine göre (spec §2.7:
# "uygulama bugünün hizbini otomatik açar"). Sadece Arapça metin alınıyor —
# aynı dosyadaki FR/EN/ID/FA/TR çevirilerinin telif durumu belirsiz, projenin
# "modern çeviri gömülmez" kuralı burada da geçerli.
HIZBS = [
    {"slug": "hizb-1-lundi", "title": "Delâilü'l-Hayrât — 1. Hizb (Pazartesi)", "day_of_week": 1, "ordering": 1},
    {"slug": "hizb-2-mardi", "title": "Delâilü'l-Hayrât — 2. Hizb (Salı)", "day_of_week": 2, "ordering": 2},
    {"slug": "hizb-3-mercredi", "title": "Delâilü'l-Hayrât — 3. Hizb (Çarşamba)", "day_of_week": 3, "ordering": 3},
    {"slug": "hizb-4-jeudi", "title": "Delâilü'l-Hayrât — 4. Hizb (Perşembe)", "day_of_week": 4, "ordering": 4},
    {"slug": "hizb-5-vendredi", "title": "Delâilü'l-Hayrât — 5. Hizb (Cuma)", "day_of_week": 5, "ordering": 5},
    {"slug": "hizb-6-samedi", "title": "Delâilü'l-Hayrât — 6. Hizb (Cumartesi)", "day_of_week": 6, "ordering": 6},
    {"slug": "hizb-7-dimanche", "title": "Delâilü'l-Hayrât — 7. Hizb (Pazar)", "day_of_week": 7, "ordering": 7},
    {"slug": "hizb-8-lundi-2", "title": "Delâilü'l-Hayrât — 8. Hizb (Pazartesi, ek)", "day_of_week": 1, "ordering": 8},
]


def fetch_hizb(slug: str) -> dict:
    resp = requests.get(f"{BASE_URL}/{slug}.json", timeout=60)
    resp.raise_for_status()
    return resp.json()


def hizb_arabic_text(edition: dict) -> str:
    return "\n".join(line["ar"] for line in edition["lines"])


def import_hizb(conn, hizb: dict, edition: dict) -> None:
    text = hizb_arabic_text(edition)
    conn.execute(
        """INSERT OR REPLACE INTO wird_texts (id, title, collection, day_of_week, ordering, text_ar)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (f"dalail-{hizb['slug']}", hizb["title"], "dalail-khayrat", hizb["day_of_week"], hizb["ordering"], text),
    )
    conn.commit()


def main() -> None:
    conn = open_db("zikir")
    for hizb in HIZBS:
        edition = fetch_hizb(hizb["slug"])
        import_hizb(conn, hizb, edition)
        print(f"{hizb['slug']}: {len(edition['lines'])} satır içe aktarıldı")


if __name__ == "__main__":
    main()

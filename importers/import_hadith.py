import requests

from common import open_db
from import_quran_text import normalize_arabic

BASE_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions"

# Kütüb-i Sitte (spec §2.3). "book" is the hadith-api's own book id;
# "slug" is that book's Arabic-edition-with-diacritics file name.
BOOKS = [
    {"book": "bukhari", "slug": "ara-bukhari", "title": "Sahîh-i Buhârî", "author": "İmam Buhârî", "death_year_hijri": 256},
    {"book": "muslim", "slug": "ara-muslim", "title": "Sahîh-i Müslim", "author": "İmam Müslim", "death_year_hijri": 261},
    {"book": "abudawud", "slug": "ara-abudawud", "title": "Sünen-i Ebû Dâvûd", "author": "Ebû Dâvûd", "death_year_hijri": 275},
    {"book": "tirmidhi", "slug": "ara-tirmidhi", "title": "Sünen-i Tirmizî", "author": "Tirmizî", "death_year_hijri": 279},
    {"book": "nasai", "slug": "ara-nasai", "title": "Sünen-i Nesâî", "author": "Nesâî", "death_year_hijri": 303},
    {"book": "ibnmajah", "slug": "ara-ibnmajah", "title": "Sünen-i İbn Mâce", "author": "İbn Mâce", "death_year_hijri": 273},
    # Kütüb-i Sitte dışı, spec §2.3'ün "Diğer" listesinde -- aynı kaynakta
    # gerçekten mevcut olduğu doğrulandı (1858 hadis, "Muwatta Malik").
    {"book": "malik", "slug": "ara-malik", "title": "Muvattâ", "author": "İmam Mâlik", "death_year_hijri": 179},
]


def fetch_edition(slug: str) -> dict:
    resp = requests.get(f"{BASE_URL}/{slug}.json", timeout=60)
    resp.raise_for_status()
    return resp.json()


def section_for_hadith(section_details: dict, hadith_number: int) -> int:
    """The source gives each section's hadith-number range, not a per-hadith
    section id, so a hadith's section must be found by which range it falls in."""
    for section_number, bounds in section_details.items():
        if bounds["hadithnumber_first"] <= hadith_number <= bounds["hadithnumber_last"]:
            return int(section_number)
    return 0


def import_book(conn, book: dict, edition: dict) -> int:
    meta = edition["metadata"]
    hadiths = edition["hadiths"]

    conn.execute(
        """INSERT OR REPLACE INTO hadith_books (id, title, author, death_year_hijri, total_hadiths)
           VALUES (?, ?, ?, ?, ?)""",
        (book["book"], book["title"], book["author"], book["death_year_hijri"], len(hadiths)),
    )

    conn.execute("DELETE FROM hadith_sections WHERE book_id = ?", (book["book"],))
    for section_number, bounds in meta["section_details"].items():
        name = meta["sections"].get(section_number, "")
        conn.execute(
            """INSERT INTO hadith_sections (book_id, section_number, name, hadith_first, hadith_last)
               VALUES (?, ?, ?, ?, ?)""",
            (book["book"], int(section_number), name, bounds["hadithnumber_first"], bounds["hadithnumber_last"]),
        )

    conn.execute("DELETE FROM hadiths WHERE book_id = ?", (book["book"],))
    conn.execute("DELETE FROM hadiths_fts WHERE book_id = ?", (book["book"],))
    for h in hadiths:
        section_number = section_for_hadith(meta["section_details"], h["hadithnumber"])
        normalized = normalize_arabic(h["text"])
        conn.execute(
            """INSERT INTO hadiths (book_id, hadith_number, section_number, text_ar)
               VALUES (?, ?, ?, ?)""",
            (book["book"], h["hadithnumber"], section_number, h["text"]),
        )
        conn.execute(
            "INSERT INTO hadiths_fts (book_id, hadith_number, text_normalized) VALUES (?, ?, ?)",
            (book["book"], h["hadithnumber"], normalized),
        )
    conn.commit()
    return len(hadiths)


def main() -> None:
    conn = open_db("hadis")
    for book in BOOKS:
        edition = fetch_edition(book["slug"])
        count = import_book(conn, book, edition)
        print(f"{book['book']}: {count} hadis içe aktarıldı")


if __name__ == "__main__":
    main()

import requests

from common import open_db
from import_quran_text import normalize_arabic

BASE_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions"
INFO_URL = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/info.min.json"
TURKISH_SOURCE = "hadith-api Türkçe edisyonu (çevirmen bilgisi kaynakta belirtilmemiş)"

# Kütüb-i Sitte (spec §2.3). "book" is the hadith-api's own book id;
# "slug" is that book's Arabic-edition-with-diacritics file name; "tr_slug"
# is the same book's real Turkish-translation edition, verified to exist for
# every book below (kullanıcı isteğiyle, 2026-09-29: "Arapça güzel de Türkçe
# de lazım"). Section/bab names stay English-only regardless -- verified the
# tur-* editions' own "sections" metadata is still in English (a structural
# property of this source, not something a language edition fixes), so real
# Turkish bab names remain a separate, unsolved item (see ROADMAP).
BOOKS = [
    {"book": "bukhari", "slug": "ara-bukhari", "tr_slug": "tur-bukhari", "title": "Sahîh-i Buhârî", "author": "İmam Buhârî", "death_year_hijri": 256},
    {"book": "muslim", "slug": "ara-muslim", "tr_slug": "tur-muslim", "title": "Sahîh-i Müslim", "author": "İmam Müslim", "death_year_hijri": 261},
    {"book": "abudawud", "slug": "ara-abudawud", "tr_slug": "tur-abudawud", "title": "Sünen-i Ebû Dâvûd", "author": "Ebû Dâvûd", "death_year_hijri": 275},
    {"book": "tirmidhi", "slug": "ara-tirmidhi", "tr_slug": "tur-tirmidhi", "title": "Sünen-i Tirmizî", "author": "Tirmizî", "death_year_hijri": 279},
    {"book": "nasai", "slug": "ara-nasai", "tr_slug": "tur-nasai", "title": "Sünen-i Nesâî", "author": "Nesâî", "death_year_hijri": 303},
    {"book": "ibnmajah", "slug": "ara-ibnmajah", "tr_slug": "tur-ibnmajah", "title": "Sünen-i İbn Mâce", "author": "İbn Mâce", "death_year_hijri": 273},
    # Kütüb-i Sitte dışı, spec §2.3'ün "Diğer" listesinde -- aynı kaynakta
    # gerçekten mevcut olduğu doğrulandı (1858 hadis, "Muwatta Malik").
    {"book": "malik", "slug": "ara-malik", "tr_slug": "tur-malik", "title": "Muvattâ", "author": "İmam Mâlik", "death_year_hijri": 179},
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


def import_book(conn, book: dict, edition: dict, tr_edition: dict | None = None, info_book: dict | None = None) -> tuple[int, int]:
    """Returns (imported_count, missing_turkish_count). tr_edition's own
    hadith numbering is looked up per Arabic hadith by hadithnumber rather
    than assumed to line up positionally -- a hadith missing from the
    Turkish edition gets text_tr = NULL and is counted, not silently
    dropped or left to crash the import."""
    meta = edition["metadata"]
    hadiths = edition["hadiths"]
    tr_by_number = {h["hadithnumber"]: h["text"] for h in (tr_edition or {}).get("hadiths", [])}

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
    conn.execute("DELETE FROM hadiths_tr_fts WHERE book_id = ?", (book["book"],))
    conn.execute("DELETE FROM hadith_grades WHERE book_id = ?", (book["book"],))
    missing_tr = 0
    info_by_number = {h["hadithnumber"]: h for h in (info_book or {}).get("hadiths", [])}
    source_url = f"{BASE_URL}/{book['slug']}.json"
    conn.execute(
        """UPDATE hadith_books SET source_url = ?, source_name = ?, edition_label = ?, license_note = ?
           WHERE id = ?""",
        (source_url, "fawazahmed0/hadith-api", "Arabic edition; source numbering", "Repository is marked Unlicense; translator and underlying-edition terms may differ.", book["book"]),
    )
    for h in hadiths:
        section_number = section_for_hadith(meta["section_details"], h["hadithnumber"])
        text_tr = tr_by_number.get(h["hadithnumber"])
        if tr_edition is not None and text_tr is None:
            missing_tr += 1
        normalized = normalize_arabic(h["text"])
        details = info_by_number.get(h["hadithnumber"], {})
        reference = details.get("reference") or {}
        conn.execute(
            """INSERT INTO hadiths
                 (book_id, hadith_number, section_number, text_ar, text_tr, translation_source, translation_kind,
                  reference_book, reference_hadith)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                book["book"], h["hadithnumber"], section_number, h["text"], text_tr,
                TURKISH_SOURCE if text_tr else None,
                "source" if text_tr else None,
                reference.get("book"), reference.get("hadith"),
            ),
        )
        conn.execute(
            "INSERT INTO hadiths_fts (book_id, hadith_number, text_normalized) VALUES (?, ?, ?)",
            (book["book"], h["hadithnumber"], normalized),
        )
        if text_tr:
            conn.execute(
                "INSERT INTO hadiths_tr_fts (book_id, hadith_number, text_tr) VALUES (?, ?, ?)",
                (book["book"], h["hadithnumber"], text_tr),
            )
        for grade in details.get("grades", []):
            if grade.get("name") and grade.get("grade"):
                conn.execute(
                    "INSERT OR IGNORE INTO hadith_grades (book_id, hadith_number, grader, grade, source_url) VALUES (?, ?, ?, ?, ?)",
                    (book["book"], h["hadithnumber"], grade["name"], grade["grade"], "https://github.com/fawazahmed0/hadith-api"),
                )
    conn.commit()
    return len(hadiths), missing_tr


def main() -> None:
    conn = open_db("hadis")
    info_response = requests.get(INFO_URL, timeout=120)
    info_response.raise_for_status()
    info = info_response.json()
    for book in BOOKS:
        edition = fetch_edition(book["slug"])
        tr_edition = fetch_edition(book["tr_slug"]) if book.get("tr_slug") else None
        count, missing_tr = import_book(conn, book, edition, tr_edition, info.get(book["book"]))
        summary = f"{book['book']}: {count} hadis içe aktarıldı"
        if tr_edition is not None:
            summary += f", {count - missing_tr} Türkçe çeviriyle"
            if missing_tr:
                summary += f" ({missing_tr} tanesinde Türkçe çeviri eksik)"
        print(summary)


if __name__ == "__main__":
    main()

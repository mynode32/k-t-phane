def test_section_for_hadith_finds_the_containing_range():
    import import_hadith as ih

    details = {"1": {"hadithnumber_first": 1, "hadithnumber_last": 7}, "2": {"hadithnumber_first": 8, "hadithnumber_last": 58}}
    assert ih.section_for_hadith(details, 1) == 1
    assert ih.section_for_hadith(details, 7) == 1
    assert ih.section_for_hadith(details, 8) == 2
    assert ih.section_for_hadith(details, 999) == 0


def test_import_book_writes_books_sections_and_hadiths_with_original_text_kept(isolated_repo):
    import common
    import import_hadith as ih

    book = {"book": "bukhari", "slug": "ara-bukhari", "title": "Sahîh-i Buhârî", "author": "İmam Buhârî", "death_year_hijri": 256}
    edition = {
        "metadata": {
            "sections": {"1": "Revelation"},
            "section_details": {"1": {"hadithnumber_first": 1, "hadithnumber_last": 2}},
        },
        "hadiths": [
            {"hadithnumber": 1, "text": "حَدَّثَنَا الْحُمَيْدِيُّ"},
            {"hadithnumber": 2, "text": "حَدَّثَنَا عَبْدُ اللَّهِ"},
        ],
    }

    conn = common.open_db("hadis")
    count = ih.import_book(conn, book, edition)

    assert count == 2
    book_row = conn.execute("SELECT title, total_hadiths FROM hadith_books WHERE id = 'bukhari'").fetchone()
    assert book_row == ("Sahîh-i Buhârî", 2)

    section_row = conn.execute(
        "SELECT name, hadith_first, hadith_last FROM hadith_sections WHERE book_id = 'bukhari' AND section_number = 1"
    ).fetchone()
    assert section_row == ("Revelation", 1, 2)

    hadith_row = conn.execute(
        "SELECT text_ar, section_number FROM hadiths WHERE book_id = 'bukhari' AND hadith_number = 1"
    ).fetchone()
    assert hadith_row == ("حَدَّثَنَا الْحُمَيْدِيُّ", 1)  # original text never mutated

    fts_row = conn.execute(
        "SELECT text_normalized FROM hadiths_fts WHERE book_id = 'bukhari' AND hadith_number = 1"
    ).fetchone()
    assert fts_row[0] == ih.normalize_arabic("حَدَّثَنَا الْحُمَيْدِيُّ")

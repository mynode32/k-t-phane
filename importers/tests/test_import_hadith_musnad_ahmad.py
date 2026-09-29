SAMPLE_MD = """######OpenITI#

#META# Title: مسند

#META#Header#End#

# بسم الله الرحمن الرحيم
### | مسند العشرة المبشرين بالجنة
### || مسند الخلفاء الراشدين
### ||| مسند أبي بكر الصديق
# 1 - حدثنا عبد الله بن أحمد، قال: حدثني أبي، من كتابه PageV01P178
~~عن قيس، قال: قام أبو بكر رضي الله عنه.
# 2 - حدثنا وكيع، قال حدثنا مسعر ms001 وسفيان.
### || مسند عمر بن الخطاب
# 4 - حدثنا يحيى بن سعيد، عن مالك، حدثني نافع.
"""


def test_parse_entries_tracks_the_current_narrator_section_across_hadiths():
    import import_hadith_musnad_ahmad as im

    entries = im.parse_entries(SAMPLE_MD)

    assert [e["hadith_number"] for e in entries] == [1, 2, 4]
    assert entries[0]["section_name"] == "مسند أبي بكر الصديق"
    assert entries[1]["section_name"] == "مسند أبي بكر الصديق"
    assert entries[2]["section_name"] == "مسند عمر بن الخطاب"


def test_parse_entries_joins_continuation_lines_and_strips_artifacts():
    import import_hadith_musnad_ahmad as im

    entries = im.parse_entries(SAMPLE_MD)

    assert entries[0]["text"] == "حدثنا عبد الله بن أحمد، قال: حدثني أبي، من كتابه عن قيس، قال: قام أبو بكر رضي الله عنه."
    # a "### |||" sub-split doesn't reset the section, and ms-markers are stripped
    assert entries[1]["text"] == "حدثنا وكيع، قال حدثنا مسعر وسفيان."


def test_parse_entries_ignores_text_before_the_first_hadith_marker():
    import import_hadith_musnad_ahmad as im

    entries = im.parse_entries(SAMPLE_MD)

    assert not any("بسم الله" in e["text"] for e in entries)


def test_group_sections_groups_consecutive_same_name_entries():
    import import_hadith_musnad_ahmad as im

    entries = im.parse_entries(SAMPLE_MD)
    sections = im.group_sections(entries)

    assert [s["name"] for s in sections] == ["مسند أبي بكر الصديق", "مسند عمر بن الخطاب"]
    assert [e["hadith_number"] for e in sections[0]["entries"]] == [1, 2]
    assert [e["hadith_number"] for e in sections[1]["entries"]] == [4]


def test_import_book_writes_books_sections_hadiths_and_fts(isolated_repo):
    import common
    import import_hadith_musnad_ahmad as im

    conn = common.open_db("hadis")
    entries = im.parse_entries(SAMPLE_MD)
    count, duplicates = im.import_book(conn, entries)

    assert count == 3
    assert duplicates == []
    book_row = conn.execute(
        "SELECT title, author, death_year_hijri, total_hadiths FROM hadith_books WHERE id = 'musnad-ahmad'"
    ).fetchone()
    assert book_row == ("Müsned-i Ahmed", "Ahmed b. Hanbel", 241, 3)

    sections = conn.execute(
        "SELECT section_number, name, hadith_first, hadith_last FROM hadith_sections WHERE book_id = 'musnad-ahmad' ORDER BY section_number"
    ).fetchall()
    assert sections == [
        (1, "مسند أبي بكر الصديق", 1, 2),
        (2, "مسند عمر بن الخطاب", 4, 4),
    ]

    hadith_row = conn.execute(
        "SELECT text_ar, section_number FROM hadiths WHERE book_id = 'musnad-ahmad' AND hadith_number = 4"
    ).fetchone()
    assert hadith_row == ("حدثنا يحيى بن سعيد، عن مالك، حدثني نافع.", 2)

    fts_row = conn.execute(
        "SELECT text_normalized FROM hadiths_fts WHERE book_id = 'musnad-ahmad' AND hadith_number = 1"
    ).fetchone()
    assert fts_row[0] == im.normalize_arabic(
        "حدثنا عبد الله بن أحمد، قال: حدثني أبي، من كتابه عن قيس، قال: قام أبو بكر رضي الله عنه."
    )


def test_import_book_keeps_the_first_occurrence_of_a_reused_hadith_number(isolated_repo):
    """The real book reuses a hadith number 7 times for a genuinely
    different variant narration under the same narrator -- the primary key
    can't hold both, so the first is kept and the collision is reported,
    never silently overwritten."""
    import common
    import import_hadith_musnad_ahmad as im

    dupe_md = """### || مسند الزبير بن العوام
# 1431 - حدثنا أبو عامر، الرواية الأولى.
# 1431 - حدثنا إبراهيم بن خالد، الرواية الثانية.
"""
    conn = common.open_db("hadis")
    entries = im.parse_entries(dupe_md)
    count, duplicates = im.import_book(conn, entries)

    assert count == 1
    assert duplicates == [1431]
    kept = conn.execute(
        "SELECT text_ar FROM hadiths WHERE book_id = 'musnad-ahmad' AND hadith_number = 1431"
    ).fetchone()
    assert kept == ("حدثنا أبو عامر، الرواية الأولى.",)


def test_import_book_is_idempotent(isolated_repo):
    import common
    import import_hadith_musnad_ahmad as im

    conn = common.open_db("hadis")
    entries = im.parse_entries(SAMPLE_MD)
    im.import_book(conn, entries)
    im.import_book(conn, entries)

    total = conn.execute("SELECT COUNT(*) FROM hadiths WHERE book_id = 'musnad-ahmad'").fetchone()[0]
    assert total == 3


def test_fetch_raw_text_uses_the_cache_when_present(isolated_repo, monkeypatch):
    import import_hadith_musnad_ahmad as im

    cache = isolated_repo / "data" / "raw" / "hadith_openiti" / "musnad-ahmad.mARkdown"
    cache.parent.mkdir(parents=True)
    cache.write_text("cached content", encoding="utf-8")
    monkeypatch.setattr(im, "CACHE_PATH", cache)

    def fail_get(*args, **kwargs):
        raise AssertionError("a cached file must not be re-fetched over the network")

    monkeypatch.setattr(im.requests, "get", fail_get)

    assert im.fetch_raw_text() == "cached content"

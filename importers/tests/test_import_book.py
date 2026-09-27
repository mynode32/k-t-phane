SAMPLE_MD = """######OpenITI#

#META# 020.BookTITLE\t:: Test Kitabı

#META#Header#End#

# بسم الله الرحمن الرحيم
### | كتاب الطهارة
# hadha nas PageV01P021 awwal
~~wa tabi lah
### || باب السواك
# nas thani
### | كتاب الصلاة
# nas thalith
"""


def _entry(book_id="test-kitap", tags=None):
    return {
        "id": book_id,
        "title": "Test Kitabı",
        "author": "Test Müellif",
        "death_year_hijri": 400,
        "language": "ar",
        "type": "kitap",
        "origin_url": "https://example.test/kitap.txt",
        "license": "serbest",
        "tags": tags or {"tur": "Fıkıh"},
    }


def test_parse_markdown_splits_by_header_level_and_strips_page_markers():
    import import_book as ib

    sections = ib.parse_markdown(SAMPLE_MD)

    # preamble (bismillah, before any header) is kept as an untitled section
    assert sections[0]["level"] == 1
    assert sections[0]["title"] == ""
    assert sections[0]["text"] == "بسم الله الرحمن الرحيم"

    tahara = sections[1]
    assert tahara["level"] == 1
    assert tahara["title"] == "كتاب الطهارة"
    # continuation line (~~) joins with a space; page marker is stripped
    assert tahara["text"] == "hadha nas awwal wa tabi lah"

    siwak = sections[2]
    assert siwak["level"] == 2
    assert siwak["title"] == "باب السواك"
    assert siwak["text"] == "nas thani"

    salah = sections[3]
    assert salah["level"] == 1
    assert salah["title"] == "كتاب الصلاة"


def test_parse_markdown_strips_shamela_auto_toc_prefix():
    import import_book as ib

    md = "#META#Header#End#\n### | AUTO 1 - كتاب الزكاة\n# nas\n"
    sections = ib.parse_markdown(md)
    assert sections[0]["title"] == "كتاب الزكاة"


def test_import_book_writes_hierarchy_with_parent_child_links(isolated_repo):
    import common
    import import_book as ib

    entry = _entry()
    catalog_conn = common.open_db("catalog")
    kitaplar_conn = common.open_db("kitaplar")

    count = ib.import_book(catalog_conn, kitaplar_conn, entry, SAMPLE_MD)
    assert count == 4

    book_row = catalog_conn.execute("SELECT title FROM sources WHERE id = 'test-kitap'").fetchone()
    assert book_row == ("Test Kitabı",)

    rows = kitaplar_conn.execute(
        "SELECT id, parent_id, title FROM book_sections WHERE book_id = 'test-kitap' ORDER BY sort"
    ).fetchall()
    tahara_id = rows[1][0]
    siwak_parent_id = rows[2][1]
    assert siwak_parent_id == tahara_id
    assert rows[0][1] is None  # preamble has no parent
    assert rows[3][1] is None  # second kitab-level header has no parent


def test_reimporting_a_book_clears_stale_sections(isolated_repo):
    import common
    import import_book as ib

    entry = _entry()
    catalog_conn = common.open_db("catalog")
    kitaplar_conn = common.open_db("kitaplar")

    ib.import_book(catalog_conn, kitaplar_conn, entry, SAMPLE_MD)
    shorter_md = "#META#Header#End#\n### | كتاب واحد فقط\n# nas\n"
    ib.import_book(catalog_conn, kitaplar_conn, entry, shorter_md)

    remaining = kitaplar_conn.execute(
        "SELECT title FROM book_sections WHERE book_id = 'test-kitap'"
    ).fetchall()
    assert remaining == [("كتاب واحد فقط",)]


def test_link_topics_matches_whole_word_not_substring(isolated_repo):
    """'الحجر' (interdiction) must not match the 'حج' (hajj) topic keyword just
    because it contains the same three letters as a substring."""
    import common
    import import_book as ib

    catalog_conn = common.open_db("catalog")
    kitaplar_conn = common.open_db("kitaplar")
    entry = _entry()
    md = "#META#Header#End#\n### | كتاب الحج\n# nas\n### | كتاب الحجر\n# nas2\n"
    ib.import_book(catalog_conn, kitaplar_conn, entry, md)

    ib.link_topics(catalog_conn, kitaplar_conn)

    linked_titles = kitaplar_conn.execute(
        """SELECT bs.title FROM topic_links tl
           JOIN book_sections bs ON bs.id = tl.book_section_id
           WHERE tl.topic_id = 'hac'"""
    ).fetchall()
    assert linked_titles == [("كتاب الحج",)]


def test_link_sira_events_only_considers_siyer_tagged_books(isolated_repo):
    import common
    import import_book as ib

    catalog_conn = common.open_db("catalog")
    kitaplar_conn = common.open_db("kitaplar")
    siyer_entry = _entry(book_id="test-siyer", tags={"tur": "Siyer"})
    md = "#META#Header#End#\n### | حديث الفيل\n# nas\n"
    ib.import_book(catalog_conn, kitaplar_conn, siyer_entry, md)

    fiqh_entry = _entry(book_id="test-fikih", tags={"tur": "Fıkıh"})
    md2 = "#META#Header#End#\n### | باب الفيل غير ذلك\n# nas\n"
    ib.import_book(catalog_conn, kitaplar_conn, fiqh_entry, md2)

    ib.link_sira_events(catalog_conn, kitaplar_conn)

    linked_books = kitaplar_conn.execute(
        """SELECT bs.book_id FROM sira_links sl
           JOIN book_sections bs ON bs.id = sl.book_section_id
           WHERE sl.event_id = 'fil-vakasi'"""
    ).fetchall()
    assert linked_books == [("test-siyer",)]

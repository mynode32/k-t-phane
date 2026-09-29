SAMPLE_MD = """######OpenITI#

#META# Author: test
#META# Title: Test Tefsiri

#META#Header#End#

### | [1 - سورة الفاتحة]

### || [1.5]

# { إياك نعبد } مخاطبة الله PageV01P001 عز وجل { وإياك نستعين }.

### || [1.6-7]

# nas thani ms001
~~wa tabi lah

### | [2 - سورة البقرة]

### || [2.1-2]

# nas thalith
"""


def _entry(source_id="test-tafsir-openiti"):
    return {
        "id": source_id,
        "title": "Test Tefsiri",
        "author": "Test Müellif",
        "death_year_hijri": 300,
        "language": "ar",
        "type": "tefsir",
        "origin_url": "https://example.test/tafsir.txt",
        "license": "serbest",
        "tags": {"mezhep": "Şîa (İmâmiyye)", "tur": "Rivâyet"},
    }


def test_parse_openiti_tafsir_splits_by_ayah_heading_and_strips_artifacts():
    import import_tafsir_openiti as it

    blocks = it.parse_openiti_tafsir(SAMPLE_MD)

    assert blocks[0] == {
        "surah": 1,
        "ayah_from": 5,
        "ayah_to": 5,
        "text": "{ إياك نعبد } مخاطبة الله عز وجل { وإياك نستعين }.",
    }
    # a "N.M-K" heading becomes an ayah_from/ayah_to range, not a single ayah
    assert blocks[1]["surah"] == 1
    assert blocks[1]["ayah_from"] == 6
    assert blocks[1]["ayah_to"] == 7
    # continuation line (~~) joins with a space; the ms-marker is stripped
    assert blocks[1]["text"] == "nas thani wa tabi lah"

    assert blocks[2] == {"surah": 2, "ayah_from": 1, "ayah_to": 2, "text": "nas thalith"}


def test_parse_openiti_tafsir_drops_unattributed_preamble_before_first_ayah_heading():
    import import_tafsir_openiti as it

    md = "#META#Header#End#\n### | [1 - سورة الفاتحة]\n# preamble not for any ayah\n### || [1.1]\n# nas\n"
    blocks = it.parse_openiti_tafsir(md)
    assert blocks == [{"surah": 1, "ayah_from": 1, "ayah_to": 1, "text": "nas"}]


def test_load_catalog_only_takes_tefsir_entries_without_a_source_slug(isolated_repo, monkeypatch):
    """catalog.yaml also holds spa5k/tafsir_api entries (source_slug) handled
    by import_tafsir.py, and Faz 7 "kitap" entries -- neither belongs here."""
    import import_tafsir_openiti as it

    fake_catalog = isolated_repo / "catalog.yaml"
    fake_catalog.write_text(
        """
- id: test-openiti-tafsir
  title: Test Tefsiri
  type: tefsir
  origin_url: https://example.test/x
- id: test-tafsir-api
  title: API Tefsiri
  type: tefsir
  source_slug: api-slug
- id: test-book
  title: Test Kitabı
  type: kitap
- id: test-tefsirkutuphanesi
  title: TK Tefsiri
  type: tefsir
  origin_url: https://tefsirkutuphanesi.net
  tefsirkutuphanesi_folder: 1
""",
        encoding="utf-8",
    )
    monkeypatch.setattr(it, "CATALOG_PATH", fake_catalog)

    entries = it.load_catalog()
    assert [e["id"] for e in entries] == ["test-openiti-tafsir"]


def test_import_source_writes_ranged_entries_and_normalized_fts(isolated_repo):
    import common
    import import_tafsir_openiti as it

    entry = _entry()
    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")

    count = it.import_source(catalog_conn, tefsir_conn, entry, SAMPLE_MD)
    assert count == 3

    source_row = catalog_conn.execute(
        "SELECT title, author FROM sources WHERE id = 'test-tafsir-openiti'"
    ).fetchone()
    assert source_row == ("Test Tefsiri", "Test Müellif")

    tag_row = catalog_conn.execute(
        """SELECT t.group_name, t.name FROM tags t
           JOIN source_tags st ON st.tag_id = t.id
           WHERE st.source_id = 'test-tafsir-openiti'"""
    ).fetchall()
    assert ("mezhep", "Şîa (İmâmiyye)") in tag_row

    range_row = tefsir_conn.execute(
        "SELECT ayah_from, ayah_to, text FROM tafsir_entries WHERE source_id = 'test-tafsir-openiti' AND surah = 1 AND ayah_from = 6"
    ).fetchone()
    assert range_row == (6, 7, "nas thani wa tabi lah")

    match = tefsir_conn.execute(
        "SELECT ayah_from FROM tafsir_entries_fts WHERE source_id = 'test-tafsir-openiti' AND text_normalized MATCH 'thani'"
    ).fetchone()
    assert match == (6,)


def test_reimporting_a_source_clears_its_own_stale_rows_without_touching_others(isolated_repo):
    import common
    import import_tafsir_openiti as it

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")

    other_entry = _entry(source_id="other-tafsir")
    it.import_source(catalog_conn, tefsir_conn, other_entry, SAMPLE_MD)

    entry = _entry()
    it.import_source(catalog_conn, tefsir_conn, entry, SAMPLE_MD)
    shorter_md = "#META#Header#End#\n### | [1 - سورة الفاتحة]\n### || [1.1]\n# nas jadid\n"
    it.import_source(catalog_conn, tefsir_conn, entry, shorter_md)

    remaining = tefsir_conn.execute(
        "SELECT surah, ayah_from, text FROM tafsir_entries WHERE source_id = 'test-tafsir-openiti'"
    ).fetchall()
    assert remaining == [(1, 1, "nas jadid")]

    other_remaining = tefsir_conn.execute(
        "SELECT COUNT(*) FROM tafsir_entries WHERE source_id = 'other-tafsir'"
    ).fetchone()
    assert other_remaining == (3,)

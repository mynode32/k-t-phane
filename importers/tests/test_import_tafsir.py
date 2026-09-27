def _entry(source_id="test-tafsir", slug="test-tafsir-slug"):
    return {
        "id": source_id,
        "title": "Test Tefsiri",
        "author": "Test Müellif",
        "death_year_hijri": 500,
        "language": "ar",
        "type": "tefsir",
        "origin_url": "https://example.test",
        "license": "serbest",
        "source_slug": slug,
        "tags": {"mezhep": "Ehl-i Sünnet", "tur": "Rivâyet"},
    }


def test_load_catalog_skips_non_tafsir_entries(isolated_repo, monkeypatch):
    """catalog.yaml also holds Faz 7's book ('kitap') entries, which have no
    source_slug; load_catalog must not hand those to the tafsir importer."""
    import import_tafsir as it

    fake_catalog = isolated_repo / "catalog.yaml"
    fake_catalog.write_text(
        """
- id: test-tafsir
  title: Test Tefsiri
  author: Test Müellif
  language: ar
  type: tefsir
  source_slug: test-tafsir-slug
- id: test-book
  title: Test Kitabı
  author: Test Müellif
  language: ar
  type: kitap
""",
        encoding="utf-8",
    )
    monkeypatch.setattr(it, "CATALOG_PATH", fake_catalog)

    entries = it.load_catalog()
    assert [e["id"] for e in entries] == ["test-tafsir"]


def test_import_source_writes_sources_tags_and_entries(isolated_repo, monkeypatch):
    import common
    import import_tafsir as it

    entry = _entry()

    def fake_fetch_surah(slug, surah):
        if surah == 1:
            return [(1, "ayet 1 tefsiri"), (2, "ayet 2 tefsiri")]
        return []

    monkeypatch.setattr(it, "fetch_surah", fake_fetch_surah)
    monkeypatch.setattr(it, "SURAH_COUNT", 1)

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")
    count = it.import_source(catalog_conn, tefsir_conn, entry)

    assert count == 2
    source_row = catalog_conn.execute(
        "SELECT title, author FROM sources WHERE id = 'test-tafsir'"
    ).fetchone()
    assert source_row == ("Test Tefsiri", "Test Müellif")

    tag_row = catalog_conn.execute(
        """SELECT t.group_name, t.name FROM tags t
           JOIN source_tags st ON st.tag_id = t.id
           WHERE st.source_id = 'test-tafsir'"""
    ).fetchall()
    assert ("mezhep", "Ehl-i Sünnet") in tag_row

    entry_row = tefsir_conn.execute(
        "SELECT text FROM tafsir_entries WHERE source_id = 'test-tafsir' AND surah = 1 AND ayah_from = 2"
    ).fetchone()
    assert entry_row == ("ayet 2 tefsiri",)


def test_import_source_normalizes_text_for_fts_search(isolated_repo, monkeypatch):
    """The FTS table must hold normalized (harekesiz) text, not the raw
    harekeli text — otherwise a normalized search query never matches,
    unlike every other FTS table in the app (ayahs_fts, hadiths_fts)."""
    import common
    import import_tafsir as it

    entry = _entry()

    def fake_fetch_surah(slug, surah):
        if surah == 1:
            return [(1, "بِسْمِ اللَّهِ الرَّحْمَٰنِ")]
        return []

    monkeypatch.setattr(it, "fetch_surah", fake_fetch_surah)
    monkeypatch.setattr(it, "SURAH_COUNT", 1)

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")
    it.import_source(catalog_conn, tefsir_conn, entry)

    row = tefsir_conn.execute(
        "SELECT text_normalized FROM tafsir_entries_fts WHERE source_id = 'test-tafsir' AND ayah_from = 1"
    ).fetchone()
    assert row == ("بسم الله الرحمن",)

    match = tefsir_conn.execute(
        "SELECT ayah_from FROM tafsir_entries_fts WHERE text_normalized MATCH 'الرحمن'"
    ).fetchone()
    assert match == (1,)


def test_import_source_uses_each_entrys_own_ayah_number_not_position(isolated_repo, monkeypatch):
    """Regression test: some tafsirs (e.g. Celaleyn) merge commentary for
    multiple ayahs into one entry and skip the merged-away ayah numbers in
    their source JSON. Numbering entries by their position in the list
    (rather than by the ayah number the source itself reports) silently
    shifts every later entry onto the wrong ayah."""
    import common
    import import_tafsir as it

    entry = _entry()

    def fake_fetch_surah(slug, surah):
        if surah == 1:
            # ayah 2 is skipped in the source, as real merged-tafsir data does
            return [(1, "tefsir of ayah 1"), (3, "tefsir of ayah 3")]
        return []

    monkeypatch.setattr(it, "fetch_surah", fake_fetch_surah)
    monkeypatch.setattr(it, "SURAH_COUNT", 1)

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")
    it.import_source(catalog_conn, tefsir_conn, entry)

    row_2 = tefsir_conn.execute(
        "SELECT text FROM tafsir_entries WHERE source_id = 'test-tafsir' AND surah = 1 AND ayah_from = 2"
    ).fetchone()
    assert row_2 is None

    row_3 = tefsir_conn.execute(
        "SELECT text FROM tafsir_entries WHERE source_id = 'test-tafsir' AND surah = 1 AND ayah_from = 3"
    ).fetchone()
    assert row_3 == ("tefsir of ayah 3",)


def test_reimporting_a_source_clears_stale_rows_from_a_previous_run(isolated_repo, monkeypatch):
    """If a source is re-imported after its upstream numbering changed (or
    after the C-1 bug above is fixed for data imported by the old code),
    rows left over at ayah numbers the new run no longer writes must not
    survive as stale leftovers."""
    import common
    import import_tafsir as it

    entry = _entry()
    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")

    monkeypatch.setattr(it, "fetch_surah", lambda slug, surah: [(1, "old"), (2, "old-2")] if surah == 1 else [])
    monkeypatch.setattr(it, "SURAH_COUNT", 1)
    it.import_source(catalog_conn, tefsir_conn, entry)

    monkeypatch.setattr(it, "fetch_surah", lambda slug, surah: [(1, "new")] if surah == 1 else [])
    it.import_source(catalog_conn, tefsir_conn, entry)

    remaining = tefsir_conn.execute(
        "SELECT ayah_from, text FROM tafsir_entries WHERE source_id = 'test-tafsir' ORDER BY ayah_from"
    ).fetchall()
    assert remaining == [(1, "new")]

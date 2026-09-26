def test_import_source_writes_sources_tags_and_entries(isolated_repo, monkeypatch):
    import common
    import import_tafsir as it

    entry = {
        "id": "test-tafsir",
        "title": "Test Tefsiri",
        "author": "Test Müellif",
        "death_year_hijri": 500,
        "language": "ar",
        "type": "tefsir",
        "origin_url": "https://example.test",
        "license": "serbest",
        "source_slug": "test-tafsir-slug",
        "tags": {"mezhep": "Ehl-i Sünnet", "tur": "Rivâyet"},
    }

    def fake_fetch_surah(slug, surah):
        if surah == 1:
            return ["ayet 1 tefsiri", "ayet 2 tefsiri"]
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
        "SELECT text FROM tafsir_entries WHERE source_id = 'test-tafsir' AND surah = 1 AND ayah = 2"
    ).fetchone()
    assert entry_row == ("ayet 2 tefsiri",)

def _entry(source_id="tr-tefsir-test", folder=1):
    return {
        "id": source_id,
        "title": "Test Tefsiri (Türkçe)",
        "author": "Test Müellif",
        "language": "tr",
        "type": "tefsir",
        "origin_url": "https://tefsirkutuphanesi.net",
        "license": "kişisel kullanım",
        "tefsirkutuphanesi_folder": folder,
        "tags": {"mezhep": "Ehl-i Sünnet", "tur": "Rivâyet"},
    }


def test_load_catalog_only_picks_tefsirkutuphanesi_entries(isolated_repo, monkeypatch):
    """catalog.yaml also holds tafsir_api entries (source_slug) and OpenITI
    ones -- this importer must only claim its own tefsirkutuphanesi_folder
    entries, or it would try to re-fetch other sources from this site."""
    import import_tafsirkutuphanesi as itk

    fake_catalog = isolated_repo / "catalog.yaml"
    fake_catalog.write_text(
        """
- id: tr-tefsir-test
  title: Test Tefsiri
  language: tr
  type: tefsir
  tefsirkutuphanesi_folder: 1
- id: ar-tafsir-test
  title: Test Arapça
  language: ar
  type: tefsir
  source_slug: ar-tafsir-test-slug
""",
        encoding="utf-8",
    )
    monkeypatch.setattr(itk, "CATALOG_PATH", fake_catalog)

    entries = itk.load_catalog()
    assert [e["id"] for e in entries] == ["tr-tefsir-test"]


def test_clean_text_strips_tags_and_unescapes_entities():
    import import_tafsirkutuphanesi as itk

    raw = "<p>1- Elif L&acirc;m M&icirc;m</p>".encode("utf-8")
    assert itk.clean_text(raw) == "1- Elif Lâm Mîm"


def test_clean_text_decodes_raw_utf8_bytes_without_needing_entities():
    import import_tafsirkutuphanesi as itk

    raw = "<p>Rahmân ve Rahîm olan Allah'ın ismiyle.</p>".encode("utf-8")
    assert itk.clean_text(raw) == "Rahmân ve Rahîm olan Allah'ın ismiyle."


def test_import_source_writes_sources_tags_and_entries(isolated_repo, monkeypatch):
    import common
    import import_tafsirkutuphanesi as itk

    entry = _entry()

    def fake_fetch_page(folder, surah, ayah):
        if surah == 1 and ayah <= 2:
            return f"<p>{ayah} test tefsiri</p>".encode("utf-8")
        return b""

    monkeypatch.setattr(itk, "fetch_page", fake_fetch_page)

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")
    count = itk.import_source(catalog_conn, tefsir_conn, entry, ayah_counts={1: 2})

    assert count == 2
    source_row = catalog_conn.execute(
        "SELECT title, language FROM sources WHERE id = 'tr-tefsir-test'"
    ).fetchone()
    assert source_row == ("Test Tefsiri (Türkçe)", "tr")

    tag_row = catalog_conn.execute(
        """SELECT t.group_name, t.name FROM tags t
           JOIN source_tags st ON st.tag_id = t.id
           WHERE st.source_id = 'tr-tefsir-test'"""
    ).fetchall()
    assert ("mezhep", "Ehl-i Sünnet") in tag_row

    entry_row = tefsir_conn.execute(
        "SELECT text FROM tafsir_entries WHERE source_id = 'tr-tefsir-test' AND surah = 1 AND ayah_from = 2"
    ).fetchone()
    assert entry_row == ("2 test tefsiri",)


def test_import_source_skips_a_page_the_server_serves_permanently_broken(isolated_repo, monkeypatch, capsys):
    """Regression, verified against the live site: some pages (e.g.
    İbn Kesîr 3:10) are served genuinely truncated mid UTF-8 byte on every
    request -- not a caching or transfer glitch on our end, since a fresh
    curl reproduces the exact same broken bytes. One such page must not
    crash the whole 17-book import; it must be skipped like a missing one."""
    import common
    import import_tafsirkutuphanesi as itk

    entry = _entry()

    def fake_fetch_page(folder, surah, ayah):
        if surah == 1 and ayah == 1:
            return "İ".encode("utf-8")[:-1]  # truncated mid multi-byte char
        if surah == 1 and ayah == 2:
            return b"<p>2 saglam tefsir</p>"
        return b""

    monkeypatch.setattr(itk, "fetch_page", fake_fetch_page)

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")
    count = itk.import_source(catalog_conn, tefsir_conn, entry, ayah_counts={1: 2})

    assert count == 1
    assert "UYARI" in capsys.readouterr().out
    rows = tefsir_conn.execute(
        "SELECT ayah_from FROM tafsir_entries WHERE source_id = 'tr-tefsir-test'"
    ).fetchall()
    assert rows == [(2,)]


def test_import_source_skips_pages_that_clean_to_empty_text(isolated_repo, monkeypatch):
    """A 404 or an unexpectedly empty page must not create a blank tafsir
    entry that would silently outrank real content in search results."""
    import common
    import import_tafsirkutuphanesi as itk

    entry = _entry()
    monkeypatch.setattr(itk, "fetch_page", lambda folder, surah, ayah: b"")

    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")
    count = itk.import_source(catalog_conn, tefsir_conn, entry, ayah_counts={1: 1})

    assert count == 0
    assert tefsir_conn.execute("SELECT COUNT(*) FROM tafsir_entries").fetchone()[0] == 0


def test_reimporting_a_source_clears_stale_rows_from_a_previous_run(isolated_repo, monkeypatch):
    import common
    import import_tafsirkutuphanesi as itk

    entry = _entry()
    catalog_conn = common.open_db("catalog")
    tefsir_conn = common.open_db("tefsir")

    monkeypatch.setattr(itk, "fetch_page", lambda folder, surah, ayah: b"<p>old</p>")
    itk.import_source(catalog_conn, tefsir_conn, entry, ayah_counts={1: 2})

    monkeypatch.setattr(itk, "fetch_page", lambda folder, surah, ayah: b"<p>new</p>" if ayah == 1 else b"")
    itk.import_source(catalog_conn, tefsir_conn, entry, ayah_counts={1: 2})

    remaining = tefsir_conn.execute(
        "SELECT ayah_from, text FROM tafsir_entries WHERE source_id = 'tr-tefsir-test' ORDER BY ayah_from"
    ).fetchall()
    assert remaining == [(1, "new")]

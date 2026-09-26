def test_fetch_edition_parses_flat_list(monkeypatch):
    import import_quran_text as iqt

    class FakeResponse:
        def raise_for_status(self):
            pass

        def json(self):
            return {
                "quran": [
                    {"chapter": 1, "verse": 1, "text": "بِسْمِ اللَّهِ"},
                    {"chapter": 1, "verse": 2, "text": "الرَّحْمَٰنِ"},
                ]
            }

    monkeypatch.setattr(iqt.requests, "get", lambda url, timeout: FakeResponse())
    result = iqt.fetch_edition("https://example.test/edition.json")
    assert result == {(1, 1): "بِسْمِ اللَّهِ", (1, 2): "الرَّحْمَٰنِ"}


def test_main_writes_ayahs_and_keeps_original_text(isolated_repo, monkeypatch):
    import common
    import import_quran_text as iqt

    uthmani = {(1, 1): "بِسْمِ اللَّهِ"}
    simple = {(1, 1): "بسم الله"}

    def fake_fetch_edition(url):
        return uthmani if "uthmani" in url else simple

    monkeypatch.setattr(iqt, "fetch_edition", fake_fetch_edition)
    iqt.main()

    conn = common.open_db("quran")
    row = conn.execute(
        "SELECT text_uthmani, text_simple, text_normalized FROM ayahs WHERE surah = 1 AND ayah = 1"
    ).fetchone()
    assert row[0] == "بِسْمِ اللَّهِ"  # original never mutated
    assert row[1] == "بسم الله"
    assert row[2] == iqt.normalize_arabic("بِسْمِ اللَّهِ")

    fts_row = conn.execute(
        "SELECT text_normalized FROM ayahs_fts WHERE surah = 1 AND ayah = 1"
    ).fetchone()
    assert fts_row[0] == iqt.normalize_arabic("بِسْمِ اللَّهِ")

def test_parse_morphology_line_extracts_root_and_lemma():
    import import_lugat as il

    row = il.parse_morphology_line("1:2:2:2\tحَمْدُ\tN\tROOT:حمد|LEM:حَمْد|M|NOM")
    assert row == {
        "surah": 1,
        "ayah": 2,
        "word_position": 2,
        "segment_position": 2,
        "text_ar": "حَمْدُ",
        "pos": "N",
        "root": "حمد",
        "lemma": "حَمْد",
        "features": "ROOT:حمد|LEM:حَمْد|M|NOM",
    }


def test_parse_morphology_line_handles_no_root_or_lemma():
    import import_lugat as il

    row = il.parse_morphology_line("1:1:3:2\tرَّحْمَٰنِ\tP\tDET|PREF")
    assert row["root"] is None
    assert row["lemma"] is None


def test_parse_morphology_line_returns_none_for_malformed_lines():
    import import_lugat as il

    assert il.parse_morphology_line("not enough columns") is None


def test_import_morphology_writes_rows_and_is_idempotent(isolated_repo, monkeypatch):
    import common
    import import_lugat as il

    monkeypatch.setattr(
        il,
        "fetch_morphology_lines",
        lambda: ["1:1:1:1\tبِ\tP\tP|PREF|LEM:ب", "1:1:1:2\tسْمِ\tN\tROOT:سمو|LEM:اسْم|M|GEN"],
    )
    conn = common.open_db("lugat")
    count = il.import_morphology(conn)
    assert count == 2

    row = conn.execute(
        "SELECT root, lemma, pos FROM word_morphology WHERE surah=1 AND ayah=1 AND word_position=1 AND segment_position=2"
    ).fetchone()
    assert row == ("سمو", "اسْم", "N")

    # re-running must not duplicate rows (a fresh full re-import each time)
    count_again = il.import_morphology(conn)
    assert count_again == 2
    total = conn.execute("SELECT COUNT(*) FROM word_morphology").fetchone()[0]
    assert total == 2


def test_fetch_morphology_lines_decodes_utf8_when_server_omits_charset(monkeypatch):
    # Regression: the real server sends Content-Type: application/octet-stream
    # with no charset, so requests' auto-detected .text mis-guessed the
    # encoding and turned Arabic into CJK-range mojibake. Must decode the raw
    # bytes as UTF-8 explicitly instead of trusting resp.text.
    import import_lugat as il

    class FakeResponse:
        content = "1:1:1:1\tبِ\tP\tP|PREF|LEM:ب".encode("utf-8")
        # Simulates requests guessing the wrong encoding (as it does for the
        # real server, which sends no charset) -- .text must NOT be used.
        text = content.decode("latin-1")

        def raise_for_status(self):
            pass

    monkeypatch.setattr(il.requests, "get", lambda *a, **k: FakeResponse())
    lines = il.fetch_morphology_lines()
    assert lines == ["1:1:1:1\tبِ\tP\tP|PREF|LEM:ب"]


def test_import_glosses_writes_rows(isolated_repo, monkeypatch):
    import common
    import import_lugat as il

    monkeypatch.setattr(il, "SURAH_COUNT", 1)
    monkeypatch.setattr(
        il,
        "fetch_chapter_words",
        lambda surah: [
            {
                "verse_number": 1,
                "words": [
                    {
                        "char_type_name": "word",
                        "position": 1,
                        "text_uthmani": "بِسْمِ",
                        "translation": {"text": "In the name"},
                        "transliteration": {"text": "bismi"},
                    },
                    {"char_type_name": "end", "position": 2},
                ],
            }
        ],
    )
    conn = common.open_db("lugat")
    count = il.import_glosses(conn)
    assert count == 1

    row = conn.execute(
        "SELECT text_ar, gloss_en, transliteration FROM word_glosses WHERE surah=1 AND ayah=1 AND word_position=1"
    ).fetchone()
    assert row == ("بِسْمِ", "In the name", "bismi")

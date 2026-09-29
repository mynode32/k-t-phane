SAMPLE_LINES = [
    '{"word": "شيخ", "lang_code": "ar", "pos": "noun", '
    '"forms": [{"form": "شَيْخ", "tags": ["canonical"]}], '
    '"senses": [{"glosses": ["yaşlı adam"]}, {"glosses": ["dinî önder"]}]}',
    '{"word": "kelime", "lang_code": "tr", "senses": [{"glosses": ["ilgisiz dil"]}]}',
    '{"word": "بلا", "lang_code": "ar", "senses": [{"glosses": []}]}',
]


def test_canonical_headword_prefers_the_diacritized_canonical_form():
    import import_dictionary_tr as idt

    entry = {"word": "شيخ", "forms": [{"form": "شَيْخ", "tags": ["canonical"]}]}
    assert idt.canonical_headword(entry) == "شَيْخ"


def test_canonical_headword_falls_back_to_the_bare_word_when_no_canonical_form():
    import import_dictionary_tr as idt

    assert idt.canonical_headword({"word": "شيخ", "forms": []}) == "شيخ"


def test_parse_entry_joins_multiple_senses_and_dedupes():
    import import_dictionary_tr as idt

    row = idt.parse_entry(SAMPLE_LINES[0])
    assert row == {"headword_ar": "شَيْخ", "meaning_tr": "yaşlı adam; dinî önder"}


def test_parse_entry_skips_non_arabic_language_entries():
    import import_dictionary_tr as idt

    assert idt.parse_entry(SAMPLE_LINES[1]) is None


def test_parse_entry_skips_entries_with_no_gloss_text():
    import import_dictionary_tr as idt

    assert idt.parse_entry(SAMPLE_LINES[2]) is None


def test_parse_entry_skips_blank_lines():
    import import_dictionary_tr as idt

    assert idt.parse_entry("   ") is None


def test_import_entries_writes_rows_and_is_idempotent(isolated_repo):
    import common
    import import_dictionary_tr as idt

    conn = common.open_db("lugat")
    count = idt.import_entries(conn, SAMPLE_LINES)
    assert count == 1

    row = conn.execute("SELECT headword_ar, meaning_tr, source, license FROM dictionary_entries").fetchone()
    assert row == ("شَيْخ", "yaşlı adam; dinî önder", idt.SOURCE_LABEL, idt.LICENSE)

    count_again = idt.import_entries(conn, SAMPLE_LINES)
    assert count_again == 1
    total = conn.execute("SELECT COUNT(*) FROM dictionary_entries").fetchone()[0]
    assert total == 1


def test_fetch_jsonl_text_uses_the_cache_when_present(isolated_repo, monkeypatch):
    import import_dictionary_tr as idt

    cache = isolated_repo / "data" / "raw" / "wiktionary_tr_arabic" / "kaikki-arapca.jsonl"
    cache.parent.mkdir(parents=True)
    cache.write_text("cached content", encoding="utf-8")
    monkeypatch.setattr(idt, "CACHE_PATH", cache)

    def fail_get(*args, **kwargs):
        raise AssertionError("a cached file must not be re-fetched over the network")

    monkeypatch.setattr(idt.requests, "get", fail_get)

    assert idt.fetch_jsonl_text() == "cached content"

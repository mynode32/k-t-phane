SAMPLE_PAGE = """# 1. Fatiha suresi 1. ayet

## Arapça

بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح۪يمِ

## Kelimeler

| # | kelime | anlam | kök |
|---|---|---|---|
| 1 | بِسْمِ — bismi | adıyla | سمو — Sin-Mim-Vav |
| 2 | ٱللَّهِ — llahi | Allah'ın | — |
| 3 | ٱلرَّحْمَـٰنِ — r-rahmani | Rahman | رحم — Ra-Ha-Mim |
| 4 | ٱلرَّحِيمِ — r-rahimi | Rahim | رحم — Ra-Ha-Mim |

---
Sonraki: https://acikkuran.com/fatiha-suresi/2-ayet-meali.md
Alındığı tarih: 2026-09-28
Açık Kuran — https://acikkuran.com — CC BY-NC-SA 4.0 — Alıntılarken çevirmenin adını belirtin.
"""


def test_parse_word_row_splits_arabic_from_transliteration_and_meaning():
    import import_acikkuran_words as ia

    row = ia.parse_word_row("| 1 | بِسْمِ — bismi | adıyla | سمو — Sin-Mim-Vav |")
    assert row == {"word_position": 1, "text_ar": "بِسْمِ", "meaning_tr": "adıyla"}


def test_parse_word_row_treats_a_bare_dash_meaning_as_none():
    import import_acikkuran_words as ia

    row = ia.parse_word_row("| 2 | ٱللَّهِ — llahi | — | — |")
    assert row["meaning_tr"] is None


def test_parse_word_row_returns_none_for_header_and_separator_lines():
    import import_acikkuran_words as ia

    assert ia.parse_word_row("| # | kelime | anlam | kök |") is None
    assert ia.parse_word_row("|---|---|---|---|") is None
    assert ia.parse_word_row("some prose, not a table row") is None


def test_parse_word_table_extracts_all_rows_and_stops_at_the_footer():
    import import_acikkuran_words as ia

    rows = ia.parse_word_table(SAMPLE_PAGE)
    assert [r["word_position"] for r in rows] == [1, 2, 3, 4]
    assert rows[0]["text_ar"] == "بِسْمِ"
    assert rows[0]["meaning_tr"] == "adıyla"
    assert rows[1]["meaning_tr"] == "Allah'ın"


def test_parse_word_table_returns_empty_list_when_section_missing():
    import import_acikkuran_words as ia

    assert ia.parse_word_table("# no kelimeler section here") == []


def test_import_words_writes_rows_and_is_idempotent(isolated_repo):
    import common
    import import_acikkuran_words as ia

    conn = common.open_db("lugat")
    fetch = lambda surah, ayah: SAMPLE_PAGE
    imported, mismatched = ia.import_words(conn, {1: 1}, fetch=fetch)
    assert imported == 4
    assert mismatched == 0

    row = conn.execute(
        "SELECT text_ar, meaning_tr FROM word_translations_tr WHERE surah=1 AND ayah=1 AND word_position=2"
    ).fetchone()
    assert row == ("ٱللَّهِ", "Allah'ın")

    imported_again, _ = ia.import_words(conn, {1: 1}, fetch=fetch)
    assert imported_again == 4
    total = conn.execute("SELECT COUNT(*) FROM word_translations_tr").fetchone()[0]
    assert total == 4


def test_import_words_detects_a_word_count_mismatch_against_morphology(isolated_repo):
    import common
    import import_acikkuran_words as ia

    conn = common.open_db("lugat")
    # Real morphology says this ayah has 5 words, but the fetched table only
    # has 4 -- must be reported, not silently trusted.
    conn.execute(
        "INSERT INTO word_morphology (surah, ayah, word_position, segment_position, text_ar, pos, features) "
        "VALUES (1, 1, 5, 1, 'x', 'N', '')"
    )
    conn.commit()

    imported, mismatched = ia.import_words(conn, {1: 1}, fetch=lambda surah, ayah: SAMPLE_PAGE)
    assert imported == 4
    assert mismatched == 1


def test_import_words_skips_and_reports_an_ayah_with_no_table(isolated_repo, capsys):
    import common
    import import_acikkuran_words as ia

    conn = common.open_db("lugat")
    imported, mismatched = ia.import_words(conn, {1: 1}, fetch=lambda surah, ayah: "no table here")
    assert imported == 0
    assert mismatched == 0
    assert "atlandı" in capsys.readouterr().out

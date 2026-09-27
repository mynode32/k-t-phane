def test_hizb_arabic_text_joins_lines_with_newlines():
    import import_zikir as iz

    edition = {"lines": [{"ar": "بِسْمِ اللَّهِ"}, {"ar": "الرَّحْمَٰنِ الرَّحِيمِ"}]}
    assert iz.hizb_arabic_text(edition) == "بِسْمِ اللَّهِ\nالرَّحْمَٰنِ الرَّحِيمِ"


def test_import_hizb_writes_the_row_with_original_text_kept(isolated_repo):
    import common
    import import_zikir as iz

    hizb = {"slug": "hizb-1-lundi", "title": "Delâilü'l-Hayrât — 1. Hizb (Pazartesi)", "day_of_week": 1, "ordering": 1}
    edition = {"lines": [{"ar": "بِسْمِ اللَّهِ"}, {"ar": "الرَّحْمَٰنِ الرَّحِيمِ"}]}

    conn = common.open_db("zikir")
    iz.import_hizb(conn, hizb, edition)

    row = conn.execute(
        "SELECT title, collection, day_of_week, ordering, text_ar FROM wird_texts WHERE id = 'dalail-hizb-1-lundi'"
    ).fetchone()
    assert row == (
        "Delâilü'l-Hayrât — 1. Hizb (Pazartesi)",
        "dalail-khayrat",
        1,
        1,
        "بِسْمِ اللَّهِ\nالرَّحْمَٰنِ الرَّحِيمِ",
    )

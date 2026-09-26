import csv


def test_is_tafsir_row_matches_tags_or_title():
    import discover_openiti_tafsirs as d

    assert d.is_tafsir_row({"tags": "JK@تفسير القرآن", "title_lat": "Something"}) is False  # Arabic-only tag, no ASCII "tafsir"
    assert d.is_tafsir_row({"tags": "GAL@Tafsir", "title_lat": "Something"}) is True
    assert d.is_tafsir_row({"tags": "", "title_lat": "Tafsir Ahlam"}) is True
    assert d.is_tafsir_row({"tags": "", "title_lat": "Diwan"}) is False


def test_book_key_groups_editions_of_the_same_book():
    import discover_openiti_tafsirs as d

    row1 = {"local_path": "data/0104MujahidIbnJabr/0104MujahidIbnJabr.Tafsir/0104MujahidIbnJabr.Tafsir.JK000459-ara1"}
    row2 = {"local_path": "data/0104MujahidIbnJabr/0104MujahidIbnJabr.Tafsir/0104MujahidIbnJabr.Tafsir.Shamela0012810-ara2"}
    assert d.book_key(row1) == d.book_key(row2)


def test_dedupe_best_edition_prefers_primary_status_then_longest():
    import discover_openiti_tafsirs as d

    rows = [
        {"local_path": "data/A/A.Book/A.Book.ed1", "status": "sec", "tok_length": "9999"},
        {"local_path": "data/A/A.Book/A.Book.ed2", "status": "pri", "tok_length": "100"},
        {"local_path": "data/A/A.Book/A.Book.ed3", "status": "pri", "tok_length": "500"},
    ]
    result = d.dedupe_best_edition(rows)
    assert len(result) == 1
    assert result[0]["local_path"] == "data/A/A.Book/A.Book.ed3"  # pri wins over sec; longest pri wins


def test_main_writes_a_review_csv_without_touching_catalog_yaml(isolated_repo, monkeypatch):
    import common
    import discover_openiti_tafsirs as d

    monkeypatch.setattr(
        d,
        "fetch_metadata_rows",
        lambda: [
            {
                "id": "JK000459",
                "author_lat": "Mujahid Ibn Jabr",
                "author_ar": "مجاهد بن جبر",
                "title_lat": "Tafsir",
                "title_ar": "تفسير",
                "date": "0104",
                "tok_length": "85084",
                "local_path": "data/0104MujahidIbnJabr/0104MujahidIbnJabr.Tafsir/0104MujahidIbnJabr.Tafsir.JK000459-ara1",
                "tags": "GAL@Tafsir",
                "status": "pri",
            },
            {
                "id": "0001AbuTalib",
                "author_lat": "Abu Talib",
                "author_ar": "",
                "title_lat": "Diwan",
                "title_ar": "",
                "date": "0001",
                "tok_length": "100",
                "local_path": "data/0001AbuTalib/0001AbuTalib.Diwan/0001AbuTalib.Diwan.JK1-ara1",
                "tags": "",
                "status": "pri",
            },
        ],
    )
    monkeypatch.setattr(d, "OUTPUT_PATH", common.DATA_DIR / "seed" / "openiti_tafsir_candidates.csv")

    d.main()

    with open(d.OUTPUT_PATH, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 1
    assert rows[0]["openiti_id"] == "JK000459"
    assert rows[0]["death_year_hijri_approx"] == "0104"

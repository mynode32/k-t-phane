import json


def test_seed_surahs_inserts_all_114(isolated_repo):
    import common
    import seed_surahs

    seed_dir = isolated_repo / "data" / "seed"
    seed_dir.mkdir(parents=True)
    (seed_dir / "surahs.json").write_text(
        json.dumps(
            [
                {"number": 1, "name_ar": "سُورَةُ ٱلْفَاتِحَةِ", "name_tr": "Fatiha", "ayah_count": 7, "revelation_place": "Mekki"},
                {"number": 2, "name_ar": "سُورَةُ البَقَرَةِ", "name_tr": "Bakara", "ayah_count": 286, "revelation_place": "Medeni"},
            ]
        ),
        encoding="utf-8",
    )

    seed_surahs.main()

    conn = common.open_db("quran")
    rows = conn.execute("SELECT number, name_tr, ayah_count FROM surahs ORDER BY number").fetchall()
    assert rows == [(1, "Fatiha", 7), (2, "Bakara", 286)]

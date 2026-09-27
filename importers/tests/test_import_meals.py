import json


def test_import_meal_preserves_attribution_and_replaces_one_source(isolated_repo, monkeypatch):
    import common
    import import_meals as im

    meal_dir = common.RAW_DIR / "meals"
    meal_dir.mkdir(parents=True)
    payload = {
        "id": "omer-nasuhi-bilmen",
        "title": "Kur'an-ı Kerim'in Türkçe Meali Âlisi",
        "translator": "Ömer Nasuhi Bilmen",
        "origin_url": "https://example.test/bilmen",
        "license_note": "Personal library copy",
        "ordering": 40,
        "verses": [{"surah": 1, "ayah": 1, "text": "Rahman ve rahim olan Allah'ın adıyla."}],
    }
    path = meal_dir / "bilmen.json"
    path.write_text(json.dumps(payload), encoding="utf-8")
    monkeypatch.setattr(im, "MEAL_DIR", meal_dir)

    im.main()
    conn = common.open_db("quran")
    assert conn.execute("SELECT translator FROM meal_sources WHERE id = ?", (payload["id"],)).fetchone()[0] == payload["translator"]
    assert conn.execute("SELECT text FROM meal_entries WHERE source_id = ?", (payload["id"],)).fetchone()[0] == payload["verses"][0]["text"]

    payload["verses"][0]["text"] = "Değiştirilmiş metin"
    path.write_text(json.dumps(payload), encoding="utf-8")
    im.main()
    assert conn.execute("SELECT count(*) FROM meal_entries WHERE source_id = ?", (payload["id"],)).fetchone()[0] == 1
    assert conn.execute("SELECT text FROM meal_entries WHERE source_id = ?", (payload["id"],)).fetchone()[0] == "Değiştirilmiş metin"

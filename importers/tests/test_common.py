def test_open_db_applies_migrations(isolated_repo):
    import common

    conn = common.open_db("quran")
    cursor = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='surahs'")
    assert cursor.fetchone() is not None


def test_run_migrations_is_idempotent(isolated_repo):
    import common

    conn = common.open_db("catalog")
    applied_again = common.run_migrations(conn, common.MIGRATIONS_DIR / "catalog")
    assert applied_again == []

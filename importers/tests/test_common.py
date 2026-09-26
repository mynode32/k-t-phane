def test_resolve_data_dir_defaults_to_repo_data():
    import common

    assert common.resolve_data_dir({}) == common.REPO_ROOT / "data"


def test_resolve_data_dir_respects_env_override(tmp_path):
    import common

    override = str(tmp_path / "custom")
    assert common.resolve_data_dir({"KUTUPHANEM_DATA_DIR": override}) == tmp_path / "custom"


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

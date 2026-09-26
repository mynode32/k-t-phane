import shutil
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))


@pytest.fixture
def isolated_repo(tmp_path, monkeypatch):
    """Point common.py's paths at a throwaway repo copy with real migrations."""
    import common

    repo_root = Path(__file__).resolve().parent.parent.parent
    (tmp_path / "app").mkdir()
    shutil.copytree(repo_root / "app" / "migrations", tmp_path / "app" / "migrations")

    monkeypatch.setattr(common, "REPO_ROOT", tmp_path)
    monkeypatch.setattr(common, "MIGRATIONS_DIR", tmp_path / "app" / "migrations")
    monkeypatch.setattr(common, "DATA_DIR", tmp_path / "data")
    monkeypatch.setattr(common, "LIBRARY_DIR", tmp_path / "data" / "library")
    monkeypatch.setattr(common, "RAW_DIR", tmp_path / "data" / "raw")
    return tmp_path

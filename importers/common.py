import os
import sqlite3
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
MIGRATIONS_DIR = REPO_ROOT / "app" / "migrations"


def resolve_data_dir(env: dict[str, str] | None = None) -> Path:
    """The importers must write into the same data directory the app reads
    from. In dev that's the repo's data/ folder (the default below); a
    packaged app's data directory is per-user (see connection.ts's
    getDataDir), so KUTUPHANEM_DATA_DIR lets importers target that instead."""
    env = os.environ if env is None else env
    override = env.get("KUTUPHANEM_DATA_DIR")
    return Path(override) if override else REPO_ROOT / "data"


DATA_DIR = resolve_data_dir()
LIBRARY_DIR = DATA_DIR / "library"
RAW_DIR = DATA_DIR / "raw"


def run_migrations(conn: sqlite3.Connection, migrations_dir: Path) -> list[str]:
    conn.execute(
        "CREATE TABLE IF NOT EXISTS _migrations (filename TEXT PRIMARY KEY, applied_at TEXT NOT NULL)"
    )
    applied = {row[0] for row in conn.execute("SELECT filename FROM _migrations")}
    newly_applied = []
    for path in sorted(migrations_dir.glob("*.sql")):
        if path.name in applied:
            continue
        conn.executescript(path.read_text(encoding="utf-8"))
        conn.execute(
            "INSERT INTO _migrations (filename, applied_at) VALUES (?, datetime('now'))",
            (path.name,),
        )
        conn.commit()
        newly_applied.append(path.name)
    return newly_applied


def open_db(name: str) -> sqlite3.Connection:
    LIBRARY_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(LIBRARY_DIR / f"{name}.db")
    conn.execute("PRAGMA journal_mode = WAL")
    run_migrations(conn, MIGRATIONS_DIR / name)
    return conn

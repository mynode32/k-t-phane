"""Create a consistent read-only SQLite backup before a local data upgrade."""
from __future__ import annotations

import sqlite3
import sys
from pathlib import Path


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("usage: backup_sqlite.py SOURCE.db DESTINATION.db")
    source_path = Path(sys.argv[1]).resolve(strict=True)
    destination_path = Path(sys.argv[2]).resolve()
    if destination_path.exists():
        raise FileExistsError(destination_path)
    destination_path.parent.mkdir(parents=True, exist_ok=True)
    source = sqlite3.connect(f"file:{source_path.as_posix()}?mode=ro", uri=True)
    destination = sqlite3.connect(destination_path)
    try:
        source.backup(destination)
    finally:
        destination.close()
        source.close()
    print(destination_path)


if __name__ == "__main__":
    main()

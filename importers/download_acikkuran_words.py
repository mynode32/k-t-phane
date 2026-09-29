"""Downloads and caches acikkuran.com's per-ayah Markdown pages.

Each ayah's tefsir/meal/word-table page is served at a stable, session-free
numeric URL with no slug required -- verified live:

    https://acikkuran.com/{surah}/{ayah}.md

(the canonical HTML page also has a slug, e.g. /fatiha-suresi/1-ayet-meali,
but the .md twin works directly off the numbers). The site's own robots.txt
explicitly allows this: "you may index this site and you may quote it when
answering someone, naming the translator" (Content-Signal: search=yes,
ai-input=yes, ai-train=no) -- we quote per-word, with attribution in the UI,
never train on it. Every page's footer also carries the site's own
CC BY-NC-SA 4.0 notice.

Unlike tefsirkutuphanesi.net, the server here does send a proper charset
(Content-Type: text/markdown; charset=utf-8, verified live), so there's no
mojibake risk -- but pages are still decoded explicitly rather than trusting
`resp.text`, matching this project's other downloaders.
"""

import time
from pathlib import Path

import requests

from common import RAW_DIR, open_db

BASE_URL = "https://acikkuran.com"
CACHE_DIR = RAW_DIR / "acikkuran"
MAX_RETRIES = 5

_session = requests.Session()
_session.headers.update({"User-Agent": "Mozilla/5.0 (Kutuphanem/1.0 personal-use importer)"})


def page_url(surah: int, ayah: int) -> str:
    return f"{BASE_URL}/{surah}/{ayah}.md"


def page_cache_path(surah: int, ayah: int) -> Path:
    return CACHE_DIR / f"{surah:03d}" / f"{ayah:03d}.md"


def fetch_page(surah: int, ayah: int) -> str:
    """Returns the cached Markdown text, fetching over the network only on a
    cache miss -- same resumable/retry/truncation-detection pattern as
    download_tefsirkutuphanesi.fetch_page (see that module's docstring for
    why each of these is needed against a real multi-hour run)."""
    path = page_cache_path(surah, ayah)
    if path.exists():
        cached = path.read_bytes()
        try:
            return cached.decode("utf-8")
        except UnicodeDecodeError:
            pass
    last_error: requests.RequestException | None = None
    for attempt in range(MAX_RETRIES):
        try:
            resp = _session.get(page_url(surah, ayah), timeout=30)
            resp.raise_for_status()
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(resp.content)
            return resp.content.decode("utf-8")
        except requests.RequestException as e:
            last_error = e
            time.sleep(2**attempt)
    raise last_error


def get_ayah_counts() -> dict[int, int]:
    conn = open_db("quran")
    try:
        rows = conn.execute("SELECT number, ayah_count FROM surahs ORDER BY number").fetchall()
    finally:
        conn.close()
    return dict(rows)


def download_all(ayah_counts: dict[int, int], delay: float = 0.2) -> int:
    fetched = 0
    for surah, count in ayah_counts.items():
        for ayah in range(1, count + 1):
            already_cached = page_cache_path(surah, ayah).exists()
            fetch_page(surah, ayah)
            if not already_cached:
                fetched += 1
                time.sleep(delay)
    return fetched


def main() -> None:
    ayah_counts = get_ayah_counts()
    fetched = download_all(ayah_counts)
    print(f"{fetched} yeni sayfa indirildi (geri kalan zaten önbellekte)")


if __name__ == "__main__":
    main()

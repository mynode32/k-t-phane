"""Downloads and caches raw tefsir pages from tefsirkutuphanesi.net.

The site is an old session-driven PHP app (changesession.php + gettext.php,
AJAX-only navigation), but every ayah's tefsir text is also served as a
plain static file with no session/cookie required, at a predictable path:

    /Kitaplar/Tefsir/{folder:02d}/{surah:03d}/{ayah:03d}.htm

`folder` is the site's own internal book id, which is NOT the same as the
1-indexed position of the tefsir in its own "kitaplar" <select> menu (there's
a gap at folder 09 with no corresponding menu entry, so books 9-17 in the
menu are offset by +1) -- verified against the real site by POSTing each
book id to changesession.php and reading back the "text" field's leading
folder segment (see BOOKS below for the confirmed mapping).

Each site page also has an ayah 000, which is the WHOLE SURAH's tefsir
concatenated onto one page (used by the site for a "read the whole sûre"
view) -- not a per-ayah entry, so it is deliberately never fetched here;
only 001..ayah_count are.

The pages carry no charset in their Content-Type (same class of bug fixed
in import_lugat.py), but were verified by hand to decode cleanly as UTF-8
in every book tried; some books' pages are plain ASCII with the Turkish
letters written out as HTML entities instead of raw bytes (e.g. the Keşşâf
book here), so all pages must go through html.unescape() too -- both are
handled in import_tefsirkutuphanesi.py's clean_text(), not here (this
module only fetches and caches raw, unmodified bytes).
"""

import argparse
import time
from pathlib import Path

import requests

from common import RAW_DIR, open_db

BASE_URL = "https://tefsirkutuphanesi.net"
CACHE_DIR = RAW_DIR / "tefsirkutuphanesi"

# id: the site's own "kitaplar" <select> value (menu order).
# folder: the real path segment under /Kitaplar/Tefsir/, confirmed live.
BOOKS = [
    {"id": 1, "folder": 1, "title": "Celâleyn Tefsiri"},
    {"id": 2, "folder": 2, "title": "Beydâvî Tefsiri"},
    {"id": 3, "folder": 3, "title": "Nesefî / Medârik Tefsiri"},
    {"id": 4, "folder": 4, "title": "Kurtubî Tefsiri"},
    {"id": 5, "folder": 5, "title": "Ez-Zâdu'l-Mesîr Tefsiri"},
    {"id": 6, "folder": 6, "title": "Ed-Durru'l-Mensûr Tefsiri"},
    {"id": 7, "folder": 7, "title": "İrşâd, Ebü's-Suûd Tefsiri"},
    {"id": 8, "folder": 8, "title": "Fahreddin Râzî Tefsiri"},
    {"id": 9, "folder": 10, "title": "Taberî Tefsiri"},
    {"id": 10, "folder": 11, "title": "Rûhu'l-Beyân"},
    {"id": 11, "folder": 12, "title": "Elmalılı - Orijinal"},
    {"id": 12, "folder": 13, "title": "Elmalılı - Sadeleştirilmiş"},
    {"id": 13, "folder": 14, "title": "Besâiru'l Kur'an"},
    {"id": 14, "folder": 15, "title": "İbn Kesîr Tefsiri"},
    {"id": 15, "folder": 16, "title": "Seyyid Kutub - Fî Zılâli'l-Kur'ân Tefsiri"},
    {"id": 16, "folder": 17, "title": "Tefhimü'l-Kur'an - Mevdûdî"},
    {"id": 17, "folder": 18, "title": "Keşşâf Tefsiri"},
]

_session = requests.Session()
_session.headers.update({"User-Agent": "Mozilla/5.0 (Kutuphanem/1.0 personal-use importer)"})


def page_url(folder: int, surah: int, ayah: int) -> str:
    return f"{BASE_URL}/Kitaplar/Tefsir/{folder:02d}/{surah:03d}/{ayah:03d}.htm"


def page_cache_path(folder: int, surah: int, ayah: int) -> Path:
    return CACHE_DIR / f"{folder:02d}" / f"{surah:03d}" / f"{ayah:03d}.htm"


MAX_RETRIES = 5


def fetch_page(folder: int, surah: int, ayah: int) -> bytes:
    """Returns the raw cached bytes, fetching over the network only on a
    cache miss (every call is safe to repeat -- a partially finished
    download resumes exactly where it left off).

    A multi-hour run over one shared session eventually hits a transient
    reset (verified live: the real server dropped the connection partway
    through book 2) -- retried with backoff instead of aborting the whole
    remaining run over one blip.

    A cached file is also re-fetched if it fails to decode as UTF-8: a run
    that gets killed (e.g. the OS reaping it under memory pressure, verified
    live) mid-write can leave a truncated .htm on disk, which would
    otherwise sit there passing every future cache check as if it were a
    complete, valid page."""
    path = page_cache_path(folder, surah, ayah)
    if path.exists():
        cached = path.read_bytes()
        try:
            cached.decode("utf-8")
            return cached
        except UnicodeDecodeError:
            pass
    last_error: requests.RequestException | None = None
    for attempt in range(MAX_RETRIES):
        try:
            resp = _session.get(page_url(folder, surah, ayah), timeout=30)
            resp.raise_for_status()
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(resp.content)
            return resp.content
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


def download_book(folder: int, ayah_counts: dict[int, int], delay: float = 0.2) -> int:
    fetched = 0
    for surah, count in ayah_counts.items():
        for ayah in range(1, count + 1):
            already_cached = page_cache_path(folder, surah, ayah).exists()
            fetch_page(folder, surah, ayah)
            if not already_cached:
                fetched += 1
                time.sleep(delay)
    return fetched


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--folder", type=int, action="append", help="tek bir kitabın folder numarası (tekrar edilebilir)")
    parser.add_argument("--all", action="store_true", help="17 kitabın tamamı")
    parser.add_argument("--delay", type=float, default=0.2, help="gerçek ağ isteği başına bekleme (saniye)")
    args = parser.parse_args()

    if args.all:
        folders = [b["folder"] for b in BOOKS]
    elif args.folder:
        folders = args.folder
    else:
        parser.error("--folder N (en az bir kez) veya --all gerekli")
        return

    ayah_counts = get_ayah_counts()
    by_folder = {b["folder"]: b["title"] for b in BOOKS}
    for folder in folders:
        title = by_folder.get(folder, f"folder {folder}")
        print(f"{title} (folder {folder}) indiriliyor...")
        try:
            fetched = download_book(folder, ayah_counts, delay=args.delay)
            print(f"{title}: {fetched} yeni sayfa indirildi (geri kalan zaten önbellekte)")
        except requests.RequestException as e:
            # A run covering all 17 books takes hours; one book's exhausted
            # retries must not throw away progress already cached for every
            # other book queued after it -- resuming later will pick this
            # one back up from wherever it stopped.
            print(f"{title}: HATA, bu kitap atlandı (sonra tekrar denenebilir): {e}")


if __name__ == "__main__":
    main()

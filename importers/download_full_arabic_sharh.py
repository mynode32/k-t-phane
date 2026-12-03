"""Fetch Open-Hadith-Data's hadith-by-hadith Arabic elaborations.

The publisher distributes the database under ODbL 1.0 and the contents under
DBCL 1.0. Keep attribution and the original source files with the import.
"""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "data" / "raw" / "open_hadith_data"
BASE = "https://raw.githubusercontent.com/mhashim6/Open-Hadith-Data/master"
BOOKS = {
    "bukhari": "Sahih_Al-Bukhari/sahih_al-bukhari_ahadith_mushakkala_mufassala.utf8.csv",
    "muslim": "Sahih_Muslim/sahih_muslim_ahadith_mushakkala_mufassala.utf8.csv",
    "abudawud": "Sunan_Abu-Dawud/sunan_abu-dawud_ahadith_mushakkala_mufassala.utf8.csv",
    "tirmidhi": "Sunan_Al-Tirmidhi/sunan_al-tirmidhi_ahadith_mushakkala_mufassala.utf8.csv",
    "nasai": "Sunan_Al-Nasai/sunan_al-nasai_ahadith_mushakkala_mufassala.utf8.csv",
    "ibnmajah": "Sunan_Ibn-Maja/sunan_ibn-maja_ahadith_mushakkala_mufassala.utf8.csv",
    "malik": "Maliks_Muwataa/maliks_muwataa_ahadith_mushakkala_mufassala.utf8.csv",
}


def fetch(name: str, path: str) -> tuple[str, int]:
    DEST.mkdir(parents=True, exist_ok=True)
    target = DEST / f"{name}.csv"
    if target.exists() and target.stat().st_size > 1000:
        return name, target.stat().st_size
    temp = target.with_suffix(".part")
    with requests.get(f"{BASE}/{path}", stream=True, timeout=120) as response:
        response.raise_for_status()
        with temp.open("wb") as output:
            for chunk in response.iter_content(chunk_size=1024 * 1024):
                output.write(chunk)
    temp.replace(target)
    return name, target.stat().st_size


def main() -> None:
    with ThreadPoolExecutor(max_workers=3) as pool:
        futures = [pool.submit(fetch, name, path) for name, path in BOOKS.items()]
        for future in as_completed(futures):
            name, size = future.result()
            print(f"{name}: {size:,} bytes", flush=True)
    license_text = requests.get(f"{BASE}/LICENSE", timeout=30)
    license_text.raise_for_status()
    (DEST / "LICENSE").write_text(license_text.text, encoding="utf-8")


if __name__ == "__main__":
    main()

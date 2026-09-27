"""Fetch Kuran Yolu meal from Diyanet's page-data endpoint.

The endpoint is the same JSON feed used by Diyanet's official reader. We keep
the response local in data/raw/meals (ignored by git), then the normal meal
importer writes it into quran.db.
"""

import json
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests

from import_meals import MEAL_DIR

BASE = "https://kuran.diyanet.gov.tr/mushaf/qurandm/pagedata"
PAGE_COUNT = 605  # ids 0..604 correspond to reader pages 1..605
MISSING_PAGE_SLUGS = {(50, 3): "kaf", (51, 11): "zariyat", (51, 12): "zariyat", (52, 20): "tur"}


def fetch_page(page_id: int) -> dict:
    response = requests.get(
        BASE,
        params={"id": page_id, "itf": 0, "iml": 1, "iqr": 1, "ml": 5, "ql": 2, "iar": 0},
        timeout=60,
    )
    response.raise_for_status()
    return response.json()


def fetch_missing_from_reader(surah: int, ayah: int, slug: str) -> str:
    url = f"https://kuran.diyanet.gov.tr/mushaf/meal-2/{slug}-suresi-{surah}/ayet-{ayah}/kuran-yolu-meali-5"
    html = requests.get(url, timeout=60).text
    marker = '"MealAyats":'
    start = html.find(marker)
    if start < 0:
        return ""
    start = html.find("[", start)
    try:
        rows = json.JSONDecoder().raw_decode(html[start:])[0]
    except json.JSONDecodeError:
        return ""
    return next((row.get("AyetText", "") for row in rows if row.get("SureId") == surah and row.get("AyetId") == ayah), "")


def main() -> None:
    verses: list[dict] = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = [pool.submit(fetch_page, page_id) for page_id in range(PAGE_COUNT)]
        for future in as_completed(futures):
            page = future.result()
            for verse in page.get("MealAyats") or []:
                verses.append({"surah": verse["SureId"], "ayah": verse["AyetId"], "text": verse["AyetText"]})
    unique = {(v["surah"], v["ayah"]): v for v in verses}
    for key, slug in MISSING_PAGE_SLUGS.items():
        if key in unique and not str(unique[key]["text"]).strip():
            unique[key]["text"] = fetch_missing_from_reader(*key, slug)
    unique = {key: value for key, value in unique.items() if str(value["text"]).strip()}
    if len(unique) < 6200:
        raise RuntimeError(f"Kuran Yolu verisi eksik: {len(unique)} ayet alindi")
    print(f"Uyari: bos kaynak satirlari atlandi; {6236 - len(unique)} ayet icin kaynak bos dondu")
    MEAL_DIR.mkdir(parents=True, exist_ok=True)
    path = MEAL_DIR / "kuran-yolu.json"
    path.write_text(
        json.dumps(
            {
                "id": "kuran-yolu",
                "title": "Kur'an Yolu Türkçe Meal",
                "translator": "Hayrettin Karaman ve komisyon",
                "origin_url": "https://kuran.diyanet.gov.tr/mushaf/meal-2/fatiha-suresi-1/ayet-1/kuran-yolu-meali-5",
                "license_note": "Diyanet resmi sayfa verisi; kişisel kullanım ve yeniden dağıtım koşulları doğrulanmalıdır.",
                "ordering": 30,
                "verses": list(unique.values()),
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    print(f"Downloaded Kuran Yolu: {len(unique)} ayet -> {path}")


if __name__ == "__main__":
    main()

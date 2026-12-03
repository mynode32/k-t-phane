"""Download the two verified editions available from the HAEV mirror.

The files are written to data/raw/meals and remain local/ignored.  Kuran Yolu
and Ömer Nasuhi Bilmen are intentionally not guessed from an unrelated site;
drop their licensed JSON files into the same folder and run import_meals.py.
"""

import json
from pathlib import Path

import requests

from import_meals import MEAL_DIR

URLS = {
    "diyanet": "https://raw.githubusercontent.com/Dfurkantopdas/haev-meals/main/meals/diyanet.json",
    "elmalili-hamdi-yazir": "https://raw.githubusercontent.com/Dfurkantopdas/haev-meals/main/meals/elmalili.json",
    "omer-nasuhi-bilmen": "https://raw.githubusercontent.com/theilgaz/mahfuz/main/apps/web/public/translations/omer-nasuhi-bilmen.json",
}


TITLES = {
    "diyanet": "Kur'an-ı Kerim Meali",
    "elmalili-hamdi-yazir": "Hak Dini Kur'an Dili - Meal",
    "omer-nasuhi-bilmen": "Kur'an-ı Kerim'in Türkçe Meâli Âlisi",
}


def main() -> None:
    MEAL_DIR.mkdir(parents=True, exist_ok=True)
    for meal_id, url in URLS.items():
        response = requests.get(url, timeout=60)
        response.raise_for_status()
        payload = response.json()
        payload["id"] = meal_id
        payload.setdefault("title", TITLES.get(meal_id, f"{payload.get('name', meal_id)} - Meal"))
        payload.setdefault("translator", payload.get("name", meal_id))
        # The mirror's own "source"/"license" fields (when present) name the
        # true original -- e.g. this mirror's Elmalılı text is Tanzil/
        # alquran.cloud's public-domain edition, not the GitHub mirror
        # itself; defaulting straight to the mirror URL/a generic notice
        # would silently lose that more accurate attribution.
        payload.setdefault("origin_url", payload.get("source", url))
        payload.setdefault(
            "license_note", payload.get("license", "Kaynak deposunun lisans/kullanım koşulları doğrulanmalıdır.")
        )
        if meal_id == "diyanet" and not any(
            marker in payload["license_note"].casefold() for marker in ("doğrulanmalı", "belirtilmedi", "yeniden dağıtım")
        ):
            payload["license_note"] = (
                "Kaynak atıf bilgisi veriyor; yeniden dağıtım lisansı açıkça belirtilmemiş. "
                "Kişisel kullanım; uygulamayı dağıtmadan önce izin doğrulanmalı."
            )
        payload.setdefault("ordering", {"diyanet": 20, "elmalili-hamdi-yazir": 10, "omer-nasuhi-bilmen": 40}.get(meal_id, 99))
        path = MEAL_DIR / f"{meal_id}.json"
        path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        print(f"Downloaded {meal_id}: {path}")
    print("Now run: python import_meals.py")


if __name__ == "__main__":
    main()

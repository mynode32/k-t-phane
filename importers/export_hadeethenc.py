"""Export the official HadeethEnc Arabic and Turkish Excel dumps for the app.

Source files are published at https://hadeethenc.com/ar/ with explicit
redistribution conditions. Do not edit the exported source text. Keep the
version header from each workbook and refresh when a newer version is released.
"""
from __future__ import annotations

import json
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw" / "hadeethenc"
OUT = ROOT / "app" / "src" / "renderer" / "src" / "data" / "hadeethenc"


def read_dump(path: Path) -> tuple[str, dict[str, dict[str, object]]]:
    sheet = load_workbook(path, read_only=True, data_only=True).active
    rows = sheet.iter_rows(values_only=True)
    notice = str(next(rows)[0] or "")
    columns = [str(value) if value is not None else "" for value in next(rows)]
    records: dict[str, dict[str, object]] = {}
    for row in rows:
        record = {key: value for key, value in zip(columns, row) if key}
        if record.get("id") is not None:
            records[str(record["id"])] = record
    return notice, records


def main() -> None:
    ar_notice, ar_rows = read_dump(RAW / "HadeethEnc_ar-v1.7.0.xlsx")
    tr_notice, tr_rows = read_dump(RAW / "HadeethEnc_tr-v1.71.0.xlsx")
    merged = []
    for item_id, tr in tr_rows.items():
        ar = ar_rows.get(item_id)
        if not ar:
            continue
        merged.append({
            "id": item_id,
            "title_ar": tr.get("title_ar") or ar.get("title"),
            "title_tr": tr.get("title"),
            "hadith_ar": ar.get("hadith_text"),
            "hadith_tr": tr.get("hadith_text"),
            "explanation_ar": ar.get("explanation"),
            "explanation_tr": tr.get("explanation"),
            "benefits_ar": ar.get("benefits"),
            "benefits_tr": tr.get("benefits"),
            "grade_ar": ar.get("grade"),
            "grade_tr": tr.get("grade"),
            "references_ar": ar.get("takhrij"),
            "references_tr": tr.get("takhrij"),
            "source_url": f"https://hadeethenc.com/tr/browse/hadith/{item_id}",
        })
    OUT.mkdir(parents=True, exist_ok=True)
    output = OUT / "hadeethenc_ar_tr_v1_7_1_71.json"
    output.write_text(json.dumps({
        "publisher": "HadeethEnc.com",
        "source": "https://hadeethenc.com/ar/",
        "arabic_version": "1.7.0",
        "turkish_version": "1.71.0",
        "arabic_update": ar_notice,
        "turkish_update": tr_notice,
        "terms": "Redistribution permitted by publisher: preserve content unchanged, attribute publisher/source and version, keep version metadata, report translation notes to source, refresh from newer source versions, and do not use inappropriate ads.",
        "records": merged,
    }, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Arabic source rows: {len(ar_rows)}; Turkish source rows: {len(tr_rows)}; bilingual rows: {len(merged)}")
    print(f"Exported {output} ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

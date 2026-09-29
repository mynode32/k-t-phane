"""Validate the controlled taxonomy before a tafsir source is activated."""

from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parent.parent
TAXONOMY = ROOT / "importers" / "tefsir_taxonomy.yaml"


def validate(data: dict) -> list[str]:
    vocabulary = data.get("vocabulary", {})
    errors: list[str] = []
    required = {"title", "author", "language", "school", "method", "period", "coverage", "source", "license_status"}
    for source_id, source in (data.get("sources") or {}).items():
        missing = sorted(required - set(source))
        if missing:
            errors.append(f"{source_id}: eksik alanlar: {', '.join(missing)}")
        for field in ("language", "school", "period", "coverage", "license_status"):
            value = source.get(field)
            if value not in vocabulary.get(field, []):
                errors.append(f"{source_id}: {field} değeri sözlükte yok: {value}")
        for value in source.get("method", []):
            if value not in vocabulary.get("method", []):
                errors.append(f"{source_id}: method değeri sözlükte yok: {value}")
    return errors


def main() -> int:
    data = yaml.safe_load(TAXONOMY.read_text(encoding="utf-8")) or {}
    errors = validate(data)
    if errors:
        print("Tefsir sınıflandırması GEÇERSİZ:")
        print("\n".join(f"- {error}" for error in errors))
        return 1
    print(f"Tefsir sınıflandırması geçerli: {len(data.get('sources', {}))} kaynak")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from import_tevakku_dictionary import clean_pipe_meanings, normalize_ar_search, transform_tevakku_row


def test_clean_pipe_meanings_deduplicates_and_strips_pipes():
    raw = "|yazmak|telif etmek||yazmak|  kaleme almak | "
    assert clean_pipe_meanings(raw) == "yazmak · telif etmek · kaleme almak"


def test_normalize_ar_search_strips_harakat_and_normalizes_alef():
    assert normalize_ar_search("اِسْتَغْفَرَ") == "استغفر"
    assert normalize_ar_search("أَعْلَامٌ") == "اعلام"
    assert normalize_ar_search("مُوسَىٰ") == "موسي"


def test_transform_tevakku_row_falls_back_when_primary_empty():
    row = (
        10,
        "كتب",
        "كَتْب",
        "",
        "|yazma|yazış|",
        "ç. كُتُب",
        "كتب",
    )
    out = transform_tevakku_row(row, {10: ("كَتَبَ الكِتَابَ.", "Kitabı yazdı.")})
    assert out is not None
    assert out["word_ar"] == "كَتْب"
    assert out["word_norm"] == "كتب"
    assert out["meanings_primary"] == "yazma · yazış"
    assert out["meanings_secondary"] is None
    assert out["morphology_note"] == "ç. كُتُب"
    assert out["example_tr"] == "Kitabı yazdı."

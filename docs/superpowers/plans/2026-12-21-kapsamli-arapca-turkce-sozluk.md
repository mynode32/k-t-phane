# Kapsamlı Arapça–Türkçe Sözlük (173.591 Madde · Tevakku + Kur'an + Klasik Lügat) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mevcut 3.686 maddelik genel sözlüğü **173.591 maddelik kapsamlı Arapça–Türkçe sözlük** (Tevakku veri seti + 5.583 örnek cümle + çoğul/sarf bilgileri + birincil ve farklı/yan manalar) ile genişletmek; hem Windows Masaüstü (Electron) hem de Mobil (Android Capacitor APK & OTA) üzerinde harekeli/harekesiz ve ek-soyma (`ال`, `و`, `ف`, `ب`, `ل`, zamir/çoğul ekleri) destekli milisaniyelik indeksli arama ve zenginleştirilmiş sözlük kartları sunmak.

**Architecture:** `lugat.db` veritabanına `005_arabic_dictionary_tevakku.sql` migrasyonu ile B-tree indeksli (`word_norm`, `morphology_norm`) ve harici içerikli (`content='arabic_dictionary'`) FTS5 destekli `arabic_dictionary` tablosu eklenir (~34.5 MB açık, APK/ZIP içinde ~14.5 MB sıkıştırılmış). Masaüstünde `dictionary_seed.sqlite` + `dictionarySeed.ts` mevcut kullanıcıların `lugat.db` dosyasını açılışta otomatik günceller; Android'de `KutuphanemDbPlugin.java` (`ASSET_LUGAT_REV`) yeni APK'larda varlığı yeniler, `capacitorSqliteBridge.ts` ise harekesiz/ek-soyma destekli SQL sorgusu çalıştırır ve eski OTA cihazlar için mevcut `downloadLibraryDb` köprüsüyle tek tıkla sözlük paketi indirme imkânı sunar.

**Tech Stack:** SQLite3 (FTS5 + B-tree), Python 3 (`importers/import_tevakku_dictionary.py`), Electron (`better-sqlite3`), Capacitor 8 Android (`KutuphanemDbPlugin.java`), React 19 + TypeScript + Tailwind CSS v4, Vitest.

**Spec:** Kullanıcı talebi (2026-12-21) — *"Uygulamaya güzel bir sözlük ekleyeceğiz... Eksik olmasını istemiyorum, Arapça yazacak kişi oraya, direkt onun Türkçesini söyleyecek veya farklı manalarını söyleyecek."*

## Global Constraints

- Sıfır API key, %100 çevrimdışı çalışma (hem Windows Electron hem Android APK/OTA).
- Mevcut `DictionaryMatch` (`{ headword_ar, meaning_tr, source }`) arayüzü geriye dönük tam uyumlu kalmalı; yeni opsiyonel alanlar (`meanings_secondary`, `morphology_note`, `example_ar`, `example_tr`) yalnızca dolu olduğunda nesneye eklenmeli ki mevcut `queries.test.ts` `.toEqual(...)` testleri kırılmasın.
- `WordDictionary.tsx` içindeki mevcut test etiketleri (`Bilmediğiniz bir Arapça kelime yazın…`, `Ara`, `Arapça Klavye`, `⌫ Sil`, `Temizle`, `Bu kelime için bir kayıt bulunamadı.`, `Kaynak: ...`) korunmalı.
- Tüm kod ve testler geçtikten sonra kullanıcı onayı alınmadan sürüm yayını (`publish:github` / `apk_olustur.ps1`) başlatılmamalı (`sync-all-targets.md`).

## Review Focus

1. **Harekesiz Arapça arama (Android & Masaüstü):** Kullanıcı `كتب`, `صالح`, `استغفر` gibi harekesiz yazdığında harekeli başlıklar (`كَتَبَ`, `كَتَّبَ`, `صَالِح`, `اِسْتَغْفَرَ`) tam eşleşmeyle en üstte gelmeli.
2. **Harf-i tarif ve bitişik ekli kelimeler:** Kullanıcı `والكتاب`, `بالمسجد`, `علماؤهم`, `يكتبون` gibi ekli bir kelime yazdığında `generateArabicStems` ile kök/gövde (`كتاب`, `مسجد`, `علماء` / `علم`, `كتب`) bulunmalı.
3. **Çoğul kelimeden tekile ulaşma:** Kullanıcı `كتب` veya `أعلام` veya `مساجد` yazdığında `morphology_norm` (`ç. مساجد`) üzerinden ilgili tekil maddeye de ulaşabilmeli.
4. **Mevcut masaüstü kullanıcılarının yükseltilmesi:** `%APPDATA%/kutuphanem/data/library/lugat.db` içinde eski 3.686 satırlık `dictionary_entries` dolu olsa bile `seedDictionaryIfEmpty` yeni `arabic_dictionary` tablosunun boş olduğunu görüp 173.591 kaydı otomatik aktarmalı.
5. **Türkçe → Arapça çift yönlü arama:** Kullanıcı Türkçe `merhamet`, `sözleşme`, `mescit` yazdığında FTS5 (`arabic_dictionary_fts`) üzerinden milisaniyeler içinde Arapça karşılıkları bulmalı.

---

### Task 1: `lugat` Migrasyonu (`005_arabic_dictionary_tevakku.sql`) ve Veri İçe Aktarma Betiği

**Files:**
- Create: `app/migrations/lugat/005_arabic_dictionary_tevakku.sql`
- Create: `importers/import_tevakku_dictionary.py`
- Create: `importers/tests/test_import_tevakku_dictionary.py`

**Interfaces:**
- Produces SQLite table `arabic_dictionary(id, word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, morphology_norm, example_ar, example_tr)` + indexes `idx_arabic_dict_norm`, `idx_arabic_dict_morph` + FTS5 virtual table `arabic_dictionary_fts`.
- Produces updated `data/library/lugat.db`, `app/android/app/src/main/assets/library/lugat.db`, and `app/resources/dictionary_seed.sqlite` (containing both `entries` and `arabic_dictionary`).

- [ ] **Step 1: Write the failing importer unit test**

Create `importers/tests/test_import_tevakku_dictionary.py`:
```python
import sqlite3
from import_tevakku_dictionary import clean_pipe_meanings, normalize_ar_search, transform_tevakku_row


def test_clean_pipe_meanings_deduplicates_and_strips_pipes():
    raw = "|yazmak|telif etmek||yazmak|  kaleme almak | "
    assert clean_pipe_meanings(raw) == "yazmak · telif etmek · kaleme almak"


def test_normalize_ar_search_strips_harakat_and_normalizes_alef():
    assert normalize_ar_search("اِسْتَغْفَرَ") == "استغفر"
    assert normalize_ar_search("أَعْلَامٌ") == "اعلام"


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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest importers/tests/test_import_tevakku_dictionary.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'import_tevakku_dictionary'`

- [ ] **Step 3: Create migration `005_arabic_dictionary_tevakku.sql` and `importers/import_tevakku_dictionary.py`**

Create `app/migrations/lugat/005_arabic_dictionary_tevakku.sql`:
```sql
CREATE TABLE IF NOT EXISTS arabic_dictionary (
  id INTEGER PRIMARY KEY,
  word_ar TEXT NOT NULL,
  word_norm TEXT NOT NULL,
  meanings_primary TEXT NOT NULL,
  meanings_secondary TEXT,
  morphology_note TEXT,
  morphology_norm TEXT,
  example_ar TEXT,
  example_tr TEXT
);

CREATE INDEX IF NOT EXISTS idx_arabic_dict_norm ON arabic_dictionary(word_norm);
CREATE INDEX IF NOT EXISTS idx_arabic_dict_morph ON arabic_dictionary(morphology_norm);

CREATE VIRTUAL TABLE IF NOT EXISTS arabic_dictionary_fts USING fts5(
  word_norm,
  meanings_primary,
  meanings_secondary,
  content='arabic_dictionary',
  content_rowid='id'
);
```

Create `importers/import_tevakku_dictionary.py`:
```python
"""Imports the 173,591-entry Arabic-Turkish comprehensive dictionary (Tevakku corpus)
into lugat.db and updates app/resources/dictionary_seed.sqlite + Android assets.
"""

import re
import shutil
import sqlite3
from pathlib import Path
import urllib.request

from common import RAW_DIR, ROOT_DIR, open_db

SOURCE_URL = (
    "https://raw.githubusercontent.com/cemilfatihcoskun/"
    "turkish_arabic_dictionary/main/backend/database/database.db"
)
CACHE_DB = RAW_DIR / "tevakku" / "tevakku_source.db"

HARAKAT_RE = re.compile(r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")


def normalize_ar_search(text: str) -> str:
    if not text:
        return ""
    s = HARAKAT_RE.sub("", text)
    s = (
        s.replace("أ", "ا")
        .replace("إ", "ا")
        .replace("آ", "ا")
        .replace("ٱ", "ا")
        .replace("ى", "ي")
        .replace("ؤ", "و")
        .replace("ئ", "ي")
    )
    return re.sub(r"\s+", " ", s).strip()


def clean_pipe_meanings(raw: str | None) -> str:
    if not raw:
        return ""
    seen: list[str] = []
    seen_low: set[str] = set()
    for part in raw.split("|"):
        item = re.sub(r"\s+", " ", part).strip(" ,;·")
        if not item:
            continue
        low = item.lower()
        if low not in seen_low:
            seen_low.add(low)
            seen.append(item)
    return " · ".join(seen)


def transform_tevakku_row(
    row: tuple, sentence_map: dict[int, tuple[str, str]]
) -> dict | None:
    wid, w_search, w_ar, m_strong, m_weak, desc, desc_search = row
    primary = clean_pipe_meanings(m_strong)
    secondary = clean_pipe_meanings(m_weak)
    if not primary and not secondary:
        return None
    if not primary:
        primary, secondary = secondary, ""

    word_ar = (w_ar or w_search or "").strip()
    word_norm = normalize_ar_search(w_search or word_ar)
    if not word_ar or not word_norm:
        return None

    morph_note = (desc or "").strip() or None
    morph_norm = normalize_ar_search(desc_search or desc or "") or None
    ex_ar, ex_tr = sentence_map.get(wid, (None, None))

    return {
        "id": int(wid),
        "word_ar": word_ar,
        "word_norm": word_norm,
        "meanings_primary": primary,
        "meanings_secondary": secondary or None,
        "morphology_note": morph_note,
        "morphology_norm": morph_norm,
        "example_ar": (ex_ar or "").strip() or None,
        "example_tr": (ex_tr or "").strip() or None,
    }


def ensure_source_db(custom_path: Path | None = None) -> Path:
    if custom_path and custom_path.exists():
        return custom_path
    if CACHE_DB.exists() and CACHE_DB.stat().st_size > 50_000_000:
        return CACHE_DB
    CACHE_DB.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=180) as resp, open(CACHE_DB, "wb") as out:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            out.write(chunk)
    return CACHE_DB


def rebuild_seed_sqlite(lugat_conn: sqlite3.Connection, seed_path: Path) -> None:
    if seed_path.exists():
        seed_path.unlink()
    sconn = sqlite3.connect(seed_path)
    sconn.execute(
        "CREATE TABLE entries (headword_ar TEXT NOT NULL, meaning_tr TEXT NOT NULL, source TEXT NOT NULL, license TEXT NOT NULL)"
    )
    sconn.execute(
        """CREATE TABLE arabic_dictionary (
             id INTEGER PRIMARY KEY,
             word_ar TEXT NOT NULL,
             word_norm TEXT NOT NULL,
             meanings_primary TEXT NOT NULL,
             meanings_secondary TEXT,
             morphology_note TEXT,
             morphology_norm TEXT,
             example_ar TEXT,
             example_tr TEXT
           )"""
    )
    dict_rows = lugat_conn.execute(
        "SELECT headword_ar, meaning_tr, source, license FROM dictionary_entries"
    ).fetchall()
    sconn.executemany("INSERT INTO entries VALUES (?, ?, ?, ?)", dict_rows)

    ar_rows = lugat_conn.execute(
        "SELECT id, word_ar, word_norm, meanings_primary, meanings_secondary, morphology_note, morphology_norm, example_ar, example_tr FROM arabic_dictionary"
    ).fetchall()
    sconn.executemany(
        "INSERT INTO arabic_dictionary VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", ar_rows
    )
    sconn.commit()
    sconn.execute("VACUUM")
    sconn.close()


def main(source_override: Path | None = None) -> None:
    src_path = ensure_source_db(source_override)
    src_conn = sqlite3.connect(src_path)

    sentence_map: dict[int, tuple[str, str]] = {}
    for ar_s, tr_s, wid in src_conn.execute(
        "SELECT arabic_sentence, turkish_sentence, word_id FROM sentence_translations"
    ):
        if wid not in sentence_map and ar_s:
            sentence_map[int(wid)] = (ar_s, tr_s or "")

    batch: list[tuple] = []
    for raw_row in src_conn.execute(
        """SELECT arabic_word_id, arabic_word_search, arabic_word,
                  turkish_meanings_strong, turkish_meanings_weak,
                  arabic_description, arabic_description_search
           FROM word_translations"""
    ):
        item = transform_tevakku_row(raw_row, sentence_map)
        if item is None:
            continue
        batch.append(
            (
                item["id"],
                item["word_ar"],
                item["word_norm"],
                item["meanings_primary"],
                item["meanings_secondary"],
                item["morphology_note"],
                item["morphology_norm"],
                item["example_ar"],
                item["example_tr"],
            )
        )
    src_conn.close()

    lugat_conn = open_db("lugat")
    lugat_conn.execute("DELETE FROM arabic_dictionary")
    lugat_conn.executemany(
        "INSERT INTO arabic_dictionary VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", batch
    )
    lugat_conn.execute(
        "INSERT INTO arabic_dictionary_fts(arabic_dictionary_fts) VALUES('rebuild')"
    )
    lugat_conn.commit()
    lugat_conn.execute("VACUUM")

    seed_path = ROOT_DIR / "app" / "resources" / "dictionary_seed.sqlite"
    rebuild_seed_sqlite(lugat_conn, seed_path)
    lugat_conn.close()

    data_lugat = ROOT_DIR / "data" / "library" / "lugat.db"
    android_lugat = (
        ROOT_DIR / "app" / "android" / "app" / "src" / "main" / "assets" / "library" / "lugat.db"
    )
    if data_lugat.exists() and android_lugat.parent.exists():
        shutil.copy2(data_lugat, android_lugat)

    print(f"Tamamlandı: {len(batch)} kapsamlı sözlük maddesi lugat.db ve seed içine aktarıldı.")


if __name__ == "__main__":
    main()
```

- [ ] **Step 4: Run importer test and execute import**

Run: `pytest importers/tests/test_import_tevakku_dictionary.py -v`
Expected: PASS (3 passed).
Then run `python importers/import_tevakku_dictionary.py` to populate `data/library/lugat.db`, `app/android/app/src/main/assets/library/lugat.db`, and `app/resources/dictionary_seed.sqlite`.

---

### Task 2: Masaüstü Otomatik Seed Yükseltmesi & Hızlı İndeksli Arama (`dictionarySeed.ts` + `queries.ts`)

**Files:**
- Modify: `app/src/main/db/dictionarySeed.ts`
- Modify: `app/src/main/db/queries.ts:1077-1570`
- Test: `app/tests/queries.test.ts`

**Interfaces:**
- `DictionaryMatch` extended cleanly:
  ```ts
  export interface DictionaryMatch {
    headword_ar: string
    meaning_tr: string
    source: string
    meanings_secondary?: string
    morphology_note?: string
    example_ar?: string
    example_tr?: string
  }
  ```
  (Optional properties are **only** defined on the object when non-empty so existing `.toEqual([{ headword_ar, meaning_tr, source }])` tests pass unchanged.)
- `seedDictionaryIfEmpty(lugat: Database.Database)` checks `dictionary_entries` AND independently checks `arabic_dictionary` (`SELECT COUNT(*) FROM arabic_dictionary`); if `arabic_dictionary` has `< 1000` rows and `seed` has `arabic_dictionary`, it populates `arabic_dictionary` and rebuilds `arabic_dictionary_fts` in a single transaction!

- [ ] **Step 1: Write failing tests in `app/tests/queries.test.ts`**

Add tests to `app/tests/queries.test.ts` covering:
1. Exact unvocalized Arabic search (`كتب`) returning vocalized entries (`كَتَبَ`, `كَتَّبَ`) from `arabic_dictionary` with `meanings_secondary`, `morphology_note`, and `example_tr`.
2. Prefix/affix-stripped Arabic search (`والكتاب` → `كِتَاب`) and plural morphology lookup (`مساجد` → `مَسْجِد`).
3. Turkish → Arabic FTS5 lookup (`sözleşme` → `عَهْد`).

- [ ] **Step 2: Run test to verify failure**

Run: `cd app && npx vitest run tests/queries.test.ts`
Expected: FAIL on the new `arabic_dictionary` search assertions.

- [ ] **Step 3: Implement `dictionarySeed.ts` upgrade and indexed `arabic_dictionary` queries in `queries.ts`**

In `app/src/main/db/dictionarySeed.ts`:
- Keep `dictionary_entries` seeding if empty.
- Add `arabic_dictionary` check: if `arabic_dictionary` table exists in both `lugat` and `seed`, and `lugat` has `< 1000` rows while `seed` has `> 0`, batch-insert all rows in a single `lugat.transaction(...)` and run `INSERT INTO arabic_dictionary_fts(arabic_dictionary_fts) VALUES('rebuild')`.

In `app/src/main/db/queries.ts`:
- Query `arabic_dictionary` using `WHERE word_norm = ?` (indexed B-tree, <1 ms!), stem fallbacks `WHERE word_norm IN (...)`, plural fallback `WHERE morphology_norm LIKE ?`, and FTS5 `arabic_dictionary_fts MATCH ?` for Turkish searches!
- Replace full-table scan on `word_translations_tr` when `arabic_dictionary` + targeted SQL matches already cover the query, while preserving exact Quran vocalized/normalized matches (`Kur'an (Açık Kuran)`) and `dictionary_entries` (`Vikisözlük` / `İslâmî İlimler Istılahları`)!

- [ ] **Step 4: Run `queries.test.ts` to verify all tests pass**

Run: `cd app && npx vitest run tests/queries.test.ts`
Expected: PASS (all existing + new tests pass).

---

### Task 3: Android Köprüsü (`KutuphanemDbPlugin.java` + `capacitorSqliteBridge.ts`)

**Files:**
- Modify: `app/android/app/src/main/java/com/kutuphanem/app/KutuphanemDbPlugin.java:141-175`
- Modify: `app/src/renderer/src/platform/capacitorSqliteBridge.ts:889-980`
- Test: `app/tests/renderer/webApiBridge.test.ts`

**Interfaces:**
- `KutuphanemDbPlugin.java`: Adds `private static final int ASSET_LUGAT_REV = 20261221;` alongside `ASSET_QURAN_REV` so APK upgrades copy the new `assets/library/lugat.db` automatically.
- `capacitorSqliteBridge.ts`: Upgrades `searchDictionary(query)` to normalize Arabic input (stripping harakat and normalizing `أ/إ/آ/ٱ → ا`, `ى → ي`), generates prefix/suffix stems (`ال`, `و`, `ف`, `ب`, `ل`, `هم`, `ها`, `ون`, `ين`, `ة`), queries `arabic_dictionary` (`WHERE word_norm = ?` / `IN (...)` / `arabic_dictionary_fts MATCH ?`) + `word_translations_tr` + `dictionary_entries`, and falls back gracefully if an un-updated OTA device does not yet have `arabic_dictionary`.

- [ ] **Step 1: Implement `ASSET_LUGAT_REV` and Android `searchDictionary` normalization/stemming**

Update `KutuphanemDbPlugin.java` and `capacitorSqliteBridge.ts`.

- [ ] **Step 2: Run typecheck and bridge tests**

Run: `cd app && npm run typecheck && npx vitest run tests/renderer/webApiBridge.test.ts`
Expected: PASS with 0 TypeScript errors.

---

### Task 4: Zenginleştirilmiş Sözlük Arayüzü (`WordDictionary.tsx`)

**Files:**
- Modify: `app/src/renderer/src/components/WordDictionary.tsx`
- Test: `app/tests/renderer/WordDictionary.test.tsx`

**Interfaces:**
- Consumes extended `DictionaryMatch` (`headword_ar`, `meaning_tr`, `source`, `meanings_secondary?`, `morphology_note?`, `example_ar?`, `example_tr?`).
- Keeps all existing tabs (`Terim & Kelime Arama`, `Râgıb el-İsfahânî — el-Müfredât`, `Klasik Sözlükler`, `Metin Çözümleyici`), placeholder, and keyboard controls intact.
- Renders each dictionary card with:
  1. Large harekeli Arabic headword (`r.headword_ar`) + sarf/çoğul rozeti (`r.morphology_note`, örn. `ç. كُتُب`).
  2. **Ana Türkçe Anlamlar** (`r.meaning_tr`) net, okunaklı ve vurgulu.
  3. **Diğer / Farklı Manalar** (`r.meanings_secondary`) varsa ilk satırı özet + **"Tüm Farklı Manaları Gör"** açılır/kapanır butonuyla kalabalık yapmadan gösterim.
  4. **Örnek Cümle** (`r.example_ar` + `r.example_tr`) varsa şık bir alıntı kutusu içinde gösterim.
  5. Canlı yazarken hızlı arama (260 ms debounce) + Enter / `Ara` butonu desteği.

- [ ] **Step 1: Add UI unit tests in `app/tests/renderer/WordDictionary.test.tsx`**

Test rendering of `meanings_secondary` toggle, `morphology_note` badge, and `example_ar` / `example_tr` while keeping the 3 existing tests intact.

- [ ] **Step 2: Run test to verify failure**

Run: `cd app && npx vitest run tests/renderer/WordDictionary.test.tsx`
Expected: FAIL on new secondary-meanings/morphology assertions.

- [ ] **Step 3: Update `WordDictionary.tsx`**

Implement rich dictionary cards + `Metin Çözümleyici` secondary meaning display.

- [ ] **Step 4: Run full verification suite**

Run: `cd app && npm run typecheck && npm test`
Expected: 0 TypeScript errors, 44/44 test files passing.

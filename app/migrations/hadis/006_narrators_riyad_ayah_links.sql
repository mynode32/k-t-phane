-- 006_narrators_riyad_ayah_links.sql
-- Râvî Biyografileri (Rical İlmi), Ayet-Hadis Çapraz Bağlantıları ve Riyâzü's-Sâlihîn Seçkisi

CREATE TABLE IF NOT EXISTS hadith_narrators (
  id TEXT PRIMARY KEY,
  name_tr TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  kunya TEXT,
  generation TEXT NOT NULL,
  death_year_ah TEXT,
  reliability_grade TEXT NOT NULL,
  narrations_count INTEGER DEFAULT 0,
  biography_tr TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_hadith_narrators_gen ON hadith_narrators(generation);

CREATE TABLE IF NOT EXISTS ayah_hadith_links (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  book_id TEXT NOT NULL,
  hadith_number INTEGER NOT NULL,
  relationship_type TEXT DEFAULT 'tefsir',
  note_tr TEXT
);

CREATE INDEX IF NOT EXISTS idx_ayah_hadith_ayah ON ayah_hadith_links(surah, ayah);
CREATE INDEX IF NOT EXISTS idx_ayah_hadith_book ON ayah_hadith_links(book_id, hadith_number);

CREATE TABLE IF NOT EXISTS riyadus_salihin (
  id INTEGER PRIMARY KEY,
  chapter_no INTEGER NOT NULL,
  chapter_title_tr TEXT NOT NULL,
  chapter_title_ar TEXT,
  hadith_no INTEGER NOT NULL,
  source_book_id TEXT,
  source_hadith_no INTEGER,
  text_ar TEXT NOT NULL,
  text_tr TEXT NOT NULL,
  narrator TEXT
);

CREATE INDEX IF NOT EXISTS idx_riyad_chapter ON riyadus_salihin(chapter_no);

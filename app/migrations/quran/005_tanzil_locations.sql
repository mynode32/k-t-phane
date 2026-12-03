-- Not: Bu dosya önceden `002_tanzil_locations.sql` idi; quran klasöründe `002_meals.sql` ile
-- numara çakışması olduğu için `005_`e taşındı. Zaten kurulu veritabanlarında tablolar mevcut
-- olduğundan idempotent olsun diye CREATE ... IF NOT EXISTS kullanılır.
CREATE TABLE IF NOT EXISTS ayah_metadata (
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  juz INTEGER NOT NULL,
  hizb_quarter INTEGER NOT NULL,
  page INTEGER NOT NULL,
  ruku INTEGER NOT NULL,
  sajda_type TEXT,
  PRIMARY KEY (surah, ayah),
  FOREIGN KEY (surah, ayah) REFERENCES ayahs (surah, ayah) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ayah_metadata_page ON ayah_metadata (page, surah, ayah);
CREATE INDEX IF NOT EXISTS ayah_metadata_juz ON ayah_metadata (juz, surah, ayah);

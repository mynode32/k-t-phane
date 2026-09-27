-- A meal is a human translation, never a replacement for the Arabic ayah.
-- `origin_url` and `license_note` are deliberately first-class fields so an
-- importer cannot silently lose attribution or the conditions of a source.
CREATE TABLE meal_sources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  translator TEXT NOT NULL,
  origin_url TEXT NOT NULL,
  license_note TEXT NOT NULL,
  ordering INTEGER NOT NULL
);

CREATE TABLE meal_entries (
  source_id TEXT NOT NULL REFERENCES meal_sources(id),
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (source_id, surah, ayah)
);

CREATE INDEX idx_meal_entries_ayah ON meal_entries (surah, ayah, source_id);

-- Faz 5: some tefsirs (e.g. rivayet-style tafsirs whose own text groups
-- several ayahs under one report) address a run of ayahs at once, not one
-- ayah at a time. The original single-ayah `ayah` column forced those into
-- a false one-ayah pigeonhole; per spec §4's intended schema, this widens
-- it to an ayah_from/ayah_to range (single-ayah tefsirs simply have
-- ayah_from = ayah_to, so nothing about Faz 1-2's data changes in meaning).
CREATE TABLE tafsir_entries_new (
  source_id TEXT NOT NULL,
  surah INTEGER NOT NULL,
  ayah_from INTEGER NOT NULL,
  ayah_to INTEGER NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (source_id, surah, ayah_from)
);

INSERT INTO tafsir_entries_new (source_id, surah, ayah_from, ayah_to, text)
  SELECT source_id, surah, ayah, ayah, text FROM tafsir_entries;

DROP TABLE tafsir_entries;
ALTER TABLE tafsir_entries_new RENAME TO tafsir_entries;

DROP TABLE tafsir_entries_fts;
CREATE VIRTUAL TABLE tafsir_entries_fts USING fts5(
  source_id UNINDEXED,
  surah UNINDEXED,
  ayah_from UNINDEXED,
  text_normalized
);

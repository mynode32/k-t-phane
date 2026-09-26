CREATE TABLE tafsir_entries (
  source_id TEXT NOT NULL,
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  text TEXT NOT NULL,
  PRIMARY KEY (source_id, surah, ayah)
);

CREATE VIRTUAL TABLE tafsir_entries_fts USING fts5(
  source_id UNINDEXED,
  surah UNINDEXED,
  ayah UNINDEXED,
  text
);

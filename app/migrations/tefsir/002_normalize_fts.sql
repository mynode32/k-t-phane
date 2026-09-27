-- tafsir_entries_fts indexed the raw (harekeli) text, so a normalized
-- search query (as every other FTS table in the app expects) never matched.
-- Rebuild it against a normalized column, matching ayahs_fts/hadiths_fts.
DROP TABLE tafsir_entries_fts;

CREATE VIRTUAL TABLE tafsir_entries_fts USING fts5(
  source_id UNINDEXED,
  surah UNINDEXED,
  ayah UNINDEXED,
  text_normalized
);

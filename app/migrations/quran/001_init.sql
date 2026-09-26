CREATE TABLE surahs (
  number INTEGER PRIMARY KEY,
  name_ar TEXT NOT NULL,
  name_tr TEXT NOT NULL,
  ayah_count INTEGER NOT NULL,
  revelation_place TEXT NOT NULL
);

CREATE TABLE ayahs (
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  text_uthmani TEXT NOT NULL,
  text_simple TEXT NOT NULL,
  text_normalized TEXT NOT NULL,
  PRIMARY KEY (surah, ayah)
);

CREATE VIRTUAL TABLE ayahs_fts USING fts5(
  surah UNINDEXED,
  ayah UNINDEXED,
  text_normalized
);

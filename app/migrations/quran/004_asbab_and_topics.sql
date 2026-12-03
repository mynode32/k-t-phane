CREATE TABLE IF NOT EXISTS asbab_al_nuzul (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  surah INTEGER NOT NULL,
  ayah_from INTEGER NOT NULL,
  ayah_to INTEGER NOT NULL,
  source TEXT NOT NULL,
  text_ar TEXT,
  text_tr TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_asbab_surah_ayah ON asbab_al_nuzul(surah, ayah_from, ayah_to);

CREATE TABLE IF NOT EXISTS quran_topics (
  id TEXT PRIMARY KEY,
  title_tr TEXT NOT NULL,
  title_ar TEXT,
  description_tr TEXT,
  icon TEXT,
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS quran_topic_links (
  topic_id TEXT NOT NULL,
  surah INTEGER NOT NULL,
  ayah_from INTEGER NOT NULL,
  ayah_to INTEGER NOT NULL,
  note_tr TEXT,
  PRIMARY KEY (topic_id, surah, ayah_from, ayah_to)
);
CREATE INDEX IF NOT EXISTS idx_quran_topic_links ON quran_topic_links(topic_id);

-- 005_themes_crossref_nawawi.sql
-- Tematik Hadis Fihristi, Tahrîc (Çapraz Referans) ve İmam Nevevî Kırk Hadis tabloları

CREATE TABLE IF NOT EXISTS hadith_topics (
  id TEXT PRIMARY KEY,
  title_tr TEXT NOT NULL,
  title_ar TEXT,
  description_tr TEXT,
  icon TEXT,
  sort INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS hadith_topic_links (
  topic_id TEXT NOT NULL,
  book_id TEXT NOT NULL,
  hadith_number INTEGER NOT NULL,
  importance INTEGER DEFAULT 1,
  PRIMARY KEY (topic_id, book_id, hadith_number),
  FOREIGN KEY (topic_id) REFERENCES hadith_topics(id)
);

CREATE INDEX IF NOT EXISTS idx_hadith_topic_links_topic ON hadith_topic_links(topic_id, importance);
CREATE INDEX IF NOT EXISTS idx_hadith_topic_links_hadith ON hadith_topic_links(book_id, hadith_number);

CREATE TABLE IF NOT EXISTS hadith_takhrij (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cluster_id TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  is_muttafaq_alayh BOOLEAN DEFAULT 0,
  book_id TEXT NOT NULL,
  hadith_number INTEGER NOT NULL,
  notes_tr TEXT
);

CREATE INDEX IF NOT EXISTS idx_hadith_takhrij_hadith ON hadith_takhrij(book_id, hadith_number);
CREATE INDEX IF NOT EXISTS idx_hadith_takhrij_cluster ON hadith_takhrij(cluster_id);

CREATE TABLE IF NOT EXISTS nawawi_forty (
  hadith_no INTEGER PRIMARY KEY,
  title_tr TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  narrator TEXT NOT NULL,
  text_ar TEXT NOT NULL,
  text_tr TEXT NOT NULL,
  takhrij TEXT NOT NULL,
  benefits_tr TEXT,
  book_ref_id TEXT,
  book_ref_num INTEGER
);

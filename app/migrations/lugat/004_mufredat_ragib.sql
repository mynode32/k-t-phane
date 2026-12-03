-- 004_mufredat_ragib.sql
-- Râgıb el-İsfahânî el-Müfredât fi Garîbi'l-Kur'ân (Klasik Kur'an Kavramları Lügatı)

CREATE TABLE IF NOT EXISTS mufredat_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  root TEXT NOT NULL,
  word_ar TEXT NOT NULL,
  title_tr TEXT NOT NULL,
  definition_tr TEXT NOT NULL,
  quran_examples TEXT,
  category TEXT DEFAULT 'Kur''an Kavramı'
);

CREATE INDEX IF NOT EXISTS idx_mufredat_root ON mufredat_entries(root);
CREATE INDEX IF NOT EXISTS idx_mufredat_word ON mufredat_entries(word_ar);

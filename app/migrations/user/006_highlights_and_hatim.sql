-- 006_highlights_and_hatim.sql
-- Renkli Metin Çizme / Vurgulama (Highlighter) ve Hatim Takip Karnesi

CREATE TABLE IF NOT EXISTS highlights (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  color TEXT NOT NULL,
  text_snippet TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_highlights_target ON highlights(target_type, target_id);

CREATE TABLE IF NOT EXISTS hatim_tracker (
  juz_number INTEGER PRIMARY KEY,
  is_completed BOOLEAN DEFAULT 0,
  completed_at TEXT
);

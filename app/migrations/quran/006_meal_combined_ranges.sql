-- Structured combined-ayah range metadata for meals so editorial range badges
-- remain strictly separated from authentic source translation text.
CREATE TABLE IF NOT EXISTS meal_combined_ranges (
  source_id TEXT NOT NULL,
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  ayah_from INTEGER NOT NULL,
  ayah_to INTEGER NOT NULL,
  PRIMARY KEY (source_id, surah, ayah)
);

CREATE INDEX IF NOT EXISTS idx_meal_combined_ranges_lookup
  ON meal_combined_ranges(source_id, surah, ayah);

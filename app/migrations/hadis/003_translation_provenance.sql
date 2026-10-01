-- A Turkish string must never be displayed as though it were the original
-- Arabic matn.  Record both where it came from and whether it is a sourced
-- translation or an explicitly labelled machine translation.
ALTER TABLE hadiths ADD COLUMN translation_source TEXT;
ALTER TABLE hadiths ADD COLUMN translation_kind TEXT CHECK (translation_kind IN ('source', 'ai'));

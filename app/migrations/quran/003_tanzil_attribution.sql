CREATE TABLE quran_source_notices (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  version TEXT NOT NULL,
  origin_url TEXT NOT NULL,
  copyright_notice TEXT NOT NULL,
  license_name TEXT NOT NULL,
  terms_of_use TEXT NOT NULL
);

INSERT INTO quran_source_notices
  (id, title, version, origin_url, copyright_notice, license_name, terms_of_use)
VALUES
  ('tanzil-uthmani', 'Tanzil Quran Text', '1.1 (2021)', 'https://tanzil.net',
   'Copyright (C) 2007-2021 Tanzil Project', 'Creative Commons Attribution 3.0',
   'Verbatim copying and distribution are permitted; changing the Quran text is not. Clearly credit Tanzil Project and link to tanzil.net.');

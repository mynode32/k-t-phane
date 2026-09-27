CREATE TABLE wird_log (
  date TEXT NOT NULL,
  wird_id TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (date, wird_id)
);

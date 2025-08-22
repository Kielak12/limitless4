-- D1 schema for Limitless Web
CREATE TABLE IF NOT EXISTS quotes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  website TEXT,
  plan TEXT,
  message TEXT NOT NULL,
  ip TEXT,
  ua TEXT
);
-- Indexes
CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes (created_at DESC);

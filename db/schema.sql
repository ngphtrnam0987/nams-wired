-- Cloudflare D1 Schema for NAM'S WIRED Guestbook & Visitor Stats
-- Apply with: npx wrangler d1 execute nams_wired_db --file=./db/schema.sql

CREATE TABLE IF NOT EXISTS guestbook_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  website TEXT,
  avatar TEXT NOT NULL DEFAULT 'terminal',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'approved' | 'pending' | 'rejected'
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M UTC', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_guestbook_status_created
  ON guestbook_entries (status, id DESC);

CREATE TABLE IF NOT EXISTS guestbook_rate_limits (
  ip_hash TEXT PRIMARY KEY,
  last_post_epoch INTEGER NOT NULL,
  post_count_window INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS site_stats (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO site_stats (key, value) VALUES ('visits', 1);

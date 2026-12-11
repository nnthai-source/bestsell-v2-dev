CREATE TABLE IF NOT EXISTS staging_studio_backups (
    id TEXT PRIMARY KEY,
    store_id TEXT NOT NULL,
    page_key TEXT NOT NULL,
    trigger_type TEXT NOT NULL,
    label TEXT NOT NULL,
    blocks_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_studio_backups_store ON staging_studio_backups(store_id, page_key, created_at DESC);

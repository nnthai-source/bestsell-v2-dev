CREATE TABLE media_assets (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  project_id TEXT,
  industry TEXT NOT NULL DEFAULT 'general',
  slot TEXT NOT NULL DEFAULT 'gallery',
  title TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg','image/png','image/webp')),
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 3145728),
  data_base64 TEXT NOT NULL,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_media_assets_tenant ON media_assets(tenant_id, created_at DESC);
CREATE INDEX idx_media_assets_filter ON media_assets(tenant_id, industry, slot, created_at DESC);

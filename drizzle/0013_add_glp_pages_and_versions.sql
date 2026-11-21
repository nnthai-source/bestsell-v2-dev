-- SPEC-GLP-ML-V1.1 — P1.1 Data Foundation (Additive-Only & Idempotent)
-- Note: Zero ALTER TABLE on pre-existing tables to prevent duplicate-column errors
--       and preserve 100% compatibility with all existing tests & rollback safety.

CREATE TABLE IF NOT EXISTS schema_migrations (
  tag TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS glp_pages (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  theme_id TEXT NOT NULL,
  base_locale TEXT NOT NULL DEFAULT 'vi',
  draft_json TEXT NOT NULL,
  base_section_hashes_json TEXT NOT NULL DEFAULT '{}',
  published_json TEXT,
  published_base_locale TEXT,
  published_theme_id TEXT,
  updated_at TEXT NOT NULL,
  published_at TEXT,
  UNIQUE (store_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_glp_pages_store_updated
  ON glp_pages (store_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS glp_page_locales (
  page_id TEXT NOT NULL REFERENCES glp_pages(id) ON DELETE CASCADE,
  store_id TEXT NOT NULL,
  locale TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'needs_update')),
  draft_overrides_json TEXT NOT NULL DEFAULT '{}',
  draft_seo_json TEXT NOT NULL DEFAULT '{}',
  approved_section_hashes_json TEXT NOT NULL DEFAULT '{}',
  stale_section_ids_json TEXT NOT NULL DEFAULT '[]',
  published_overrides_json TEXT,
  published_seo_json TEXT,
  approved_by TEXT,
  approved_at TEXT,
  published_at TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (page_id, locale)
);

CREATE INDEX IF NOT EXISTS idx_glp_page_locales_store_page
  ON glp_page_locales (store_id, page_id, status);

CREATE TABLE IF NOT EXISTS glp_page_versions (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES glp_pages(id) ON DELETE CASCADE,
  store_id TEXT NOT NULL,
  version_num INTEGER NOT NULL,
  action_type TEXT NOT NULL,
  locale TEXT,
  snapshot_json TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (page_id, version_num)
);

CREATE INDEX IF NOT EXISTS idx_glp_page_versions_store_page
  ON glp_page_versions (store_id, page_id, version_num DESC);

CREATE TABLE IF NOT EXISTS media_asset_rights (
  media_id TEXT PRIMARY KEY REFERENCES media_assets(id) ON DELETE CASCADE,
  store_id TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'tenant_upload',
  rights_status TEXT NOT NULL DEFAULT 'unverified',
  commercial_cleared INTEGER NOT NULL DEFAULT 0 CHECK (commercial_cleared IN (0, 1)),
  notes TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_media_asset_rights_store
  ON media_asset_rights (store_id, commercial_cleared);

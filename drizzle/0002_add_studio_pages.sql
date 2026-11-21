CREATE TABLE staging_studio_pages (
  store_id TEXT NOT NULL,
  page_key TEXT NOT NULL CHECK (page_key IN ('home', 'products', 'about', 'landing', 'contact')),
  revision_kind TEXT NOT NULL CHECK (revision_kind IN ('draft', 'published')),
  blocks_json TEXT NOT NULL CHECK (json_valid(blocks_json) AND json_type(blocks_json) = 'array'),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (store_id, page_key, revision_kind)
);

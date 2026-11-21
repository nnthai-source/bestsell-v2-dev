CREATE TABLE re_projects (
  store_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  draft_json TEXT NOT NULL CHECK (json_valid(draft_json) AND json_type(draft_json) = 'object'),
  published_json TEXT CHECK (published_json IS NULL OR (json_valid(published_json) AND json_type(published_json) = 'object')),
  updated_at TEXT NOT NULL,
  published_at TEXT,
  PRIMARY KEY (store_id, slug)
);

CREATE TABLE re_leads (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  interest TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Mới đăng ký'
    CHECK (status IN ('Mới đăng ký', 'Đã liên hệ', 'Đã hẹn xem nhà mẫu', 'Đã giữ chỗ / Chốt')),
  created_at TEXT NOT NULL,
  FOREIGN KEY (store_id, slug) REFERENCES re_projects (store_id, slug)
);
CREATE INDEX idx_re_leads_store_project_created ON re_leads (store_id, slug, created_at DESC);

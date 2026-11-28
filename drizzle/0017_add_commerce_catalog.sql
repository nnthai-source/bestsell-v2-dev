CREATE TABLE IF NOT EXISTS tenant_categories (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  icon TEXT DEFAULT '',
  image TEXT DEFAULT '',
  desc TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(store_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_categories_store ON tenant_categories (store_id, display_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS tenant_products (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  category_id TEXT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  brand TEXT DEFAULT '',
  badge TEXT DEFAULT '',
  desc TEXT DEFAULT '',
  image TEXT DEFAULT '',
  images_json TEXT DEFAULT '[]',
  price INTEGER NOT NULL DEFAULT 0,
  compare_price INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  sku TEXT DEFAULT '',
  variants_json TEXT DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(store_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_products_store_cat ON tenant_products (store_id, category_id, status);
CREATE INDEX IF NOT EXISTS idx_products_store_sku ON tenant_products (store_id, sku);

CREATE TABLE IF NOT EXISTS tenant_store_settings (
  store_id TEXT PRIMARY KEY,
  store_name TEXT NOT NULL,
  logo TEXT DEFAULT '',
  banner TEXT DEFAULT '',
  hotline TEXT DEFAULT '',
  zalo TEXT DEFAULT '',
  email TEXT DEFAULT '',
  address TEXT DEFAULT '',
  subdomain TEXT DEFAULT '',
  theme_color TEXT DEFAULT '#e11d48',
  updated_at TEXT NOT NULL
);

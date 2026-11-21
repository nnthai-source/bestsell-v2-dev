CREATE TABLE IF NOT EXISTS staging_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL UNIQUE,
  store_id TEXT NOT NULL,
  store_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NEW_TEST_ORDER',
  payment_method TEXT NOT NULL DEFAULT 'COD_MOCK',
  total_vnd INTEGER NOT NULL,
  total_qty INTEGER NOT NULL,
  items_json TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  is_test_order INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_staging_orders_store_created
  ON staging_orders (store_id, created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS staging_sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  store_id TEXT NOT NULL,
  store_name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_staging_sessions_expires
  ON staging_sessions (expires_at);

CREATE TABLE IF NOT EXISTS tenant_payment_settings (
  store_id TEXT PRIMARY KEY,
  cod_enabled INTEGER NOT NULL DEFAULT 1 CHECK (cod_enabled IN (0, 1)),
  vietqr_enabled INTEGER NOT NULL DEFAULT 0 CHECK (vietqr_enabled IN (0, 1)),
  show_bank_in_footer INTEGER NOT NULL DEFAULT 1 CHECK (show_bank_in_footer IN (0, 1)),
  bank_bin TEXT NOT NULL DEFAULT '',
  bank_name TEXT NOT NULL DEFAULT '',
  bank_account_no TEXT NOT NULL DEFAULT '',
  bank_account_name TEXT NOT NULL DEFAULT '',
  legacy_needs_confirmation INTEGER NOT NULL DEFAULT 0 CHECK (legacy_needs_confirmation IN (0, 1)),
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS staging_order_payment_snapshots (
  order_code TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  bank_bin TEXT NOT NULL DEFAULT '',
  bank_name TEXT NOT NULL DEFAULT '',
  bank_account_no TEXT NOT NULL DEFAULT '',
  bank_account_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_payment_snapshots_store
  ON staging_order_payment_snapshots (store_id, created_at DESC);

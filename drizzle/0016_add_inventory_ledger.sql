CREATE TABLE IF NOT EXISTS inventory_ledgers (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  movement_type TEXT NOT NULL DEFAULT 'inward' CHECK (movement_type IN ('inward', 'outward', 'adjustment')),
  qty_change INTEGER NOT NULL,
  unit_cost_vnd INTEGER NOT NULL DEFAULT 0,
  running_stock INTEGER NOT NULL,
  weighted_avg_cost_vnd INTEGER NOT NULL DEFAULT 0,
  idempotency_key TEXT UNIQUE,
  note TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_inventory_store_sku ON inventory_ledgers (store_id, sku, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_idempotency ON inventory_ledgers (store_id, idempotency_key);

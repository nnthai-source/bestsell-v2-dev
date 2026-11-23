CREATE TABLE IF NOT EXISTS schema_migrations (
  tag TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  scope_key TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  endpoint TEXT NOT NULL CHECK (endpoint IN ('public:orders', 'public:re_leads', 'public:re_bookings')),
  resource_scope TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('in_progress', 'completed')),
  resource_type TEXT CHECK (resource_type IS NULL OR resource_type IN ('order', 'lead', 'booking')),
  resource_id TEXT,
  deal_id TEXT,
  response_status INTEGER NOT NULL DEFAULT 201,
  response_meta_json TEXT NOT NULL DEFAULT '{}',
  lease_expires_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_idempotency_keys_expires
  ON idempotency_keys (expires_at);

CREATE INDEX IF NOT EXISTS idx_idempotency_keys_tenant_endpoint
  ON idempotency_keys (tenant_id, endpoint, created_at DESC);
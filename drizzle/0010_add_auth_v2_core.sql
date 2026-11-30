-- BestSell V2 P0: Email-First Authentication, Multi-Store Memberships, Secure Account Recovery,
-- Provider-Agnostic Transactional Email Outbox, Rate Limiting & Security Audit Logs.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  alias TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  organization_name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  platform_role TEXT NOT NULL DEFAULT 'user' CHECK (platform_role IN ('user', 'platform_admin')),
  email_verified_at TEXT,
  mfa_enabled INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'active', 'suspended')),
  last_login_at TEXT,
  last_login_ua TEXT,
  last_login_ip TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

CREATE TABLE IF NOT EXISTS store_memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  store_id TEXT NOT NULL,
  store_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('platform_admin', 'tenant_owner', 'store_manager', 'content_editor', 'sales_agent')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  notes TEXT DEFAULT '',
  invited_by TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (user_id, store_id)
);

CREATE INDEX IF NOT EXISTS idx_store_memberships_user ON store_memberships (user_id, status);
CREATE INDEX IF NOT EXISTS idx_store_memberships_store ON store_memberships (store_id, status);

CREATE TABLE IF NOT EXISTS auth_session_meta (
  token TEXT PRIMARY KEY,
  session_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  user_agent TEXT NOT NULL DEFAULT '',
  ip_address TEXT NOT NULL DEFAULT '',
  last_seen_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_session_meta_user ON auth_session_meta (user_id);

CREATE TABLE IF NOT EXISTS auth_tokens (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify_email', 'password_reset', 'staff_invite')),
  user_id TEXT,
  email TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}',
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_tokens_email_purpose ON auth_tokens (email, purpose, created_at DESC);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  scope_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TEXT NOT NULL,
  blocked_until TEXT
);

CREATE TABLE IF NOT EXISTS auth_audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  email TEXT,
  store_id TEXT,
  event_type TEXT NOT NULL,
  ip_address TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  meta_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_audit_logs_user_time ON auth_audit_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auth_audit_logs_event_time ON auth_audit_logs (event_type, created_at DESC);

CREATE TABLE IF NOT EXISTS auth_email_outbox (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL DEFAULT 'local_outbox',
  template_key TEXT NOT NULL,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  text_body TEXT NOT NULL,
  action_url TEXT,
  meta_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'queued_local',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_email_outbox_to_time ON auth_email_outbox (to_email, created_at DESC);

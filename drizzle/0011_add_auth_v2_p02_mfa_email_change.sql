-- BestSell V2 P0.2: RFC 6238 TOTP MFA (Admin/Owner) & Secure 2-Step Email Change tokens
ALTER TABLE users ADD COLUMN mfa_secret TEXT;
ALTER TABLE users ADD COLUMN mfa_recovery_hashes TEXT;

CREATE TABLE IF NOT EXISTS auth_security_tokens (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL CHECK (purpose IN ('email_change', 'mfa_challenge')),
  user_id TEXT NOT NULL,
  email TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}',
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_sec_tokens_user_purpose ON auth_security_tokens (user_id, purpose, created_at DESC);

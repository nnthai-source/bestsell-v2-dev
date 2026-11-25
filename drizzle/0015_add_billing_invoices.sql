CREATE TABLE IF NOT EXISTS billing_invoices (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  user_id TEXT,
  user_email TEXT NOT NULL,
  shop_name TEXT,
  invoice_type TEXT NOT NULL DEFAULT 'topup' CHECK (invoice_type IN ('topup', 'plan_renewal', 'plan_upgrade', 'manual_adjustment')),
  plan_tier TEXT,
  credits_grant INTEGER NOT NULL DEFAULT 0,
  wallet_target TEXT NOT NULL DEFAULT 'topup' CHECK (wallet_target IN ('plan', 'topup', 'both')),
  duration_months INTEGER NOT NULL DEFAULT 0,
  amount_vnd INTEGER NOT NULL,
  transfer_code TEXT NOT NULL UNIQUE,
  bank_name TEXT NOT NULL DEFAULT 'MB',
  bank_account TEXT NOT NULL DEFAULT '0819005040',
  account_holder TEXT NOT NULL DEFAULT 'LE KIM PHUONG',
  qr_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'customer_reported', 'approved', 'rejected', 'manual_review')),
  customer_reported_at TEXT,
  customer_note TEXT,
  approved_by TEXT,
  approved_at TEXT,
  bank_ref_code TEXT,
  actual_amount_vnd INTEGER,
  admin_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_billing_invoices_status
  ON billing_invoices (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_billing_invoices_transfer_code
  ON billing_invoices (transfer_code);

CREATE INDEX IF NOT EXISTS idx_billing_invoices_tenant
  ON billing_invoices (tenant_id, created_at DESC);

CREATE TABLE IF NOT EXISTS tenant_credit_balances (
  tenant_id TEXT PRIMARY KEY,
  plan_credits_remaining INTEGER NOT NULL DEFAULT 500,
  plan_credits_allowance INTEGER NOT NULL DEFAULT 500,
  plan_reset_date TEXT,
  topup_credits_remaining INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

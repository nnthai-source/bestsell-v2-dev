-- Migration 0012: Premium Vertical Tenant Entitlements (1-Website Restricted Basic Tier vs Pro/Agency/Enterprise)
CREATE TABLE IF NOT EXISTS tenant_entitlements (
  tenant_id TEXT PRIMARY KEY,
  plan_tier TEXT NOT NULL DEFAULT 'basic_1site' CHECK (plan_tier IN ('basic_1site', 'pro_agency', 'enterprise')),
  max_premium_projects INTEGER NOT NULL DEFAULT 1,
  max_pricing_rows INTEGER NOT NULL DEFAULT 6,
  allow_custom_domain INTEGER NOT NULL DEFAULT 0,
  allow_stacking_plan INTEGER NOT NULL DEFAULT 0,
  allow_crm_routing INTEGER NOT NULL DEFAULT 0,
  allow_bilingual_en INTEGER NOT NULL DEFAULT 0,
  allow_ads_tracking INTEGER NOT NULL DEFAULT 0,
  allow_quotes INTEGER NOT NULL DEFAULT 0,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

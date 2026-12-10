CREATE TABLE tenant_entitlements_v2 (
  tenant_id TEXT PRIMARY KEY,
  plan_tier TEXT NOT NULL DEFAULT 'basic_1site' CHECK (plan_tier IN ('basic_1site', 'starter', 'pro_agency', 'enterprise')),
  max_premium_projects INTEGER NOT NULL DEFAULT 1,
  max_pricing_rows INTEGER NOT NULL DEFAULT 6,
  allow_custom_domain INTEGER NOT NULL DEFAULT 0,
  allow_stacking_plan INTEGER NOT NULL DEFAULT 0,
  allow_crm_routing INTEGER NOT NULL DEFAULT 0,
  allow_bilingual_en INTEGER NOT NULL DEFAULT 0,
  allow_ads_tracking INTEGER NOT NULL DEFAULT 0,
  allow_quotes INTEGER NOT NULL DEFAULT 0,
  max_subdomains INTEGER GENERATED ALWAYS AS (CASE plan_tier WHEN 'starter' THEN 3 WHEN 'pro_agency' THEN 5 WHEN 'enterprise' THEN 10 ELSE 0 END) VIRTUAL,
  max_custom_domains INTEGER GENERATED ALWAYS AS (CASE plan_tier WHEN 'starter' THEN 0 WHEN 'pro_agency' THEN 5 WHEN 'enterprise' THEN 10 ELSE 0 END) VIRTUAL,
  max_staff INTEGER GENERATED ALWAYS AS (CASE plan_tier WHEN 'starter' THEN 2 WHEN 'pro_agency' THEN 5 WHEN 'enterprise' THEN 15 ELSE 1 END) VIRTUAL,
  max_media_images INTEGER GENERATED ALWAYS AS (CASE plan_tier WHEN 'starter' THEN 1000 WHEN 'pro_agency' THEN 3500 WHEN 'enterprise' THEN 10000 ELSE 300 END) VIRTUAL,
  monthly_ai_credits INTEGER GENERATED ALWAYS AS (CASE plan_tier WHEN 'starter' THEN 100 WHEN 'pro_agency' THEN 300 WHEN 'enterprise' THEN 1000 ELSE 0 END) VIRTUAL,
  updated_by TEXT,
  updated_at TEXT NOT NULL
);

INSERT INTO tenant_entitlements_v2 (tenant_id, plan_tier, max_premium_projects, max_pricing_rows, allow_custom_domain, allow_stacking_plan, allow_crm_routing, allow_bilingual_en, allow_ads_tracking, allow_quotes, updated_by, updated_at)
SELECT tenant_id, plan_tier, max_premium_projects, max_pricing_rows, allow_custom_domain, allow_stacking_plan, allow_crm_routing, allow_bilingual_en, allow_ads_tracking, allow_quotes, updated_by, updated_at FROM tenant_entitlements;
DROP TABLE tenant_entitlements;
ALTER TABLE tenant_entitlements_v2 RENAME TO tenant_entitlements;

CREATE TABLE reserved_subdomains (
  label TEXT PRIMARY KEY COLLATE NOCASE,
  category TEXT NOT NULL,
  assigned_tenant_id TEXT,
  note TEXT,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE plan_credit_periods (
  tenant_id TEXT NOT NULL,
  period_ym TEXT NOT NULL,
  granted_allowance INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (tenant_id, period_ym)
);

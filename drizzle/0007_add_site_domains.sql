CREATE TABLE site_domains (
  domain TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  verification_token TEXT NOT NULL,
  dns_status TEXT NOT NULL DEFAULT 'pending' CHECK (dns_status IN ('pending','verified','failed')),
  ssl_status TEXT NOT NULL DEFAULT 'pending' CHECK (ssl_status IN ('pending','active','error')),
  is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0,1)),
  expires_at TEXT NOT NULL,
  verified_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_site_domains_site ON site_domains(site_id, created_at DESC);
CREATE INDEX idx_site_domains_tenant ON site_domains(tenant_id, created_at DESC);

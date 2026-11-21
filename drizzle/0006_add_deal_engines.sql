CREATE TABLE deals (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  project_id TEXT NOT NULL REFERENCES re_projects(project_id),
  lead_id TEXT UNIQUE REFERENCES re_leads(id),
  unit_code TEXT NOT NULL DEFAULT '',
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  stage TEXT NOT NULL DEFAULT 'NEW_LEAD' CHECK (stage IN (
    'NEW_LEAD','QUOTED','VISIT_BOOKED','NEGOTIATING','RESERVED','CLOSED_WON','CANCELLED'
  )),
  assigned_user_id TEXT,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_deals_tenant_project ON deals(tenant_id, project_id, created_at DESC);
CREATE INDEX idx_deals_tenant_assignee ON deals(tenant_id, assigned_user_id, created_at DESC);

CREATE TABLE quotes (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deals(id),
  tenant_id TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  unit_code TEXT NOT NULL DEFAULT '',
  price_vnd INTEGER NOT NULL CHECK (price_vnd > 0),
  discount_note TEXT NOT NULL DEFAULT '',
  payment_plan TEXT NOT NULL DEFAULT '',
  loan_summary TEXT NOT NULL DEFAULT '',
  public_token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT','SENT','ACCEPTED','SUPERSEDED')),
  created_at TEXT NOT NULL,
  UNIQUE (deal_id, version)
);

CREATE TRIGGER quotes_supersede_older_draft
AFTER INSERT ON quotes
WHEN NEW.status = 'DRAFT'
BEGIN
  UPDATE quotes SET status = 'SUPERSEDED'
  WHERE deal_id = NEW.deal_id AND version < NEW.version AND status = 'DRAFT';
END;

CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  deal_id TEXT NOT NULL REFERENCES deals(id),
  tenant_id TEXT NOT NULL,
  project_id TEXT NOT NULL REFERENCES re_projects(project_id),
  scheduled_at TEXT NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'BOOKED' CHECK (status IN ('BOOKED','RESCHEDULED','COMPLETED','CANCELLED','NO_SHOW')),
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_bookings_deal_date ON bookings(deal_id, scheduled_at DESC);

INSERT INTO deals (id, tenant_id, project_id, lead_id, customer_name, phone, email, stage, note, created_at, updated_at)
SELECT l.id, l.store_id, p.project_id, l.id, l.name, l.phone, l.email,
  CASE l.status
    WHEN 'Đã liên hệ' THEN 'NEGOTIATING'
    WHEN 'Đã hẹn xem nhà mẫu' THEN 'VISIT_BOOKED'
    WHEN 'Đã giữ chỗ / Chốt' THEN 'RESERVED'
    ELSE 'NEW_LEAD'
  END, l.note, l.created_at, l.created_at
FROM re_leads l JOIN re_projects p ON p.store_id = l.store_id AND p.slug = l.slug
ON CONFLICT (lead_id) DO NOTHING;

CREATE TRIGGER re_leads_create_deal
AFTER INSERT ON re_leads
BEGIN
  INSERT INTO deals (id, tenant_id, project_id, lead_id, customer_name, phone, email, note, created_at, updated_at)
  SELECT NEW.id, NEW.store_id, project_id, NEW.id, NEW.name, NEW.phone, NEW.email,
    NEW.note, NEW.created_at, NEW.created_at
  FROM re_projects WHERE store_id = NEW.store_id AND slug = NEW.slug;
END;

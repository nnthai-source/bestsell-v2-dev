-- Core Lead Routing (Round-Robin Auto-Assign) & SLA Speed-to-Lead settings per tenant
CREATE TABLE IF NOT EXISTS tenant_routing_settings (
  tenant_id TEXT PRIMARY KEY,
  auto_assign_mode TEXT NOT NULL DEFAULT 'manual' CHECK (auto_assign_mode IN ('manual', 'round_robin')),
  sla_minutes INTEGER NOT NULL DEFAULT 15 CHECK (sla_minutes >= 1 AND sla_minutes <= 1440),
  last_assigned_user_id TEXT,
  updated_at TEXT NOT NULL
);

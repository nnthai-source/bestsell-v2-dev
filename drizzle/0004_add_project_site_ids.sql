ALTER TABLE re_projects ADD COLUMN project_id TEXT;
ALTER TABLE re_projects ADD COLUMN site_id TEXT;
UPDATE re_projects
SET project_id = lower(hex(randomblob(16))), site_id = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX idx_re_projects_project_id ON re_projects(project_id);
CREATE UNIQUE INDEX idx_re_projects_site_id ON re_projects(site_id);

CREATE TABLE staging_site_routes (
  slug TEXT PRIMARY KEY,
  site_id TEXT NOT NULL UNIQUE REFERENCES re_projects(site_id)
);

INSERT OR IGNORE INTO staging_site_routes (slug, site_id)
SELECT slug, site_id
FROM re_projects
WHERE published_json IS NOT NULL AND slug NOT IN (
  'admin','api','assets','auth','bds','builder','commerce','docs','favicon','js',
  'mocvi','orders','pricing','prototype','saas-ui','sites','templates','v2'
)
ORDER BY published_at, store_id;

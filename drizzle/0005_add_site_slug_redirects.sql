CREATE TABLE site_slug_redirects (
  old_slug TEXT PRIMARY KEY,
  site_id TEXT NOT NULL REFERENCES re_projects(site_id),
  created_at TEXT NOT NULL
);

CREATE INDEX idx_site_slug_redirects_site ON site_slug_redirects(site_id);

CREATE TRIGGER re_projects_move_slug
AFTER UPDATE OF slug ON re_projects
WHEN OLD.slug <> NEW.slug
BEGIN
  UPDATE re_leads SET slug = NEW.slug WHERE store_id = OLD.store_id AND slug = OLD.slug;
  UPDATE staging_site_routes SET slug = NEW.slug WHERE site_id = NEW.site_id;
  INSERT INTO staging_site_routes (slug, site_id)
  SELECT NEW.slug, NEW.site_id
  WHERE NEW.published_json IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM staging_site_routes WHERE site_id = NEW.site_id);
  DELETE FROM site_slug_redirects WHERE old_slug = NEW.slug AND site_id = NEW.site_id;
  INSERT INTO site_slug_redirects (old_slug, site_id, created_at)
  SELECT OLD.slug, NEW.site_id, NEW.updated_at
  WHERE NOT EXISTS (SELECT 1 FROM staging_site_routes WHERE slug = OLD.slug)
  ON CONFLICT (old_slug) DO NOTHING;
END;

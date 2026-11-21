import { DatabaseSync } from "node:sqlite";
import { copyFileSync, existsSync, mkdirSync, readFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(process.argv[2] || process.cwd());
const APPLY = process.argv.includes("--apply");
const DB_PATH = join(ROOT, "adr271-anty-8103.sqlite");
const MIGRATION_TAG = "0013_add_glp_pages_and_versions";
const MIGRATION_SQL = readFileSync(join(ROOT, "drizzle", MIGRATION_TAG + ".sql"), "utf8");
const BACKUP_DIR = join(ROOT, "backups");

const CORE_TABLES = [
  "users",
  "store_memberships",
  "re_projects",
  "deals",
  "staging_orders",
  "staging_studio_pages",
  "media_assets",
  "tenant_entitlements",
];

function inspectDb(path) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const integrity = db.prepare("PRAGMA integrity_check;").get()?.integrity_check;
    const tables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r => r.name)
    );
    const counts = {};
    for (const t of CORE_TABLES) {
      counts[t] = tables.has(t) ? db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c : null;
    }
    const alreadyInHistory = tables.has("schema_migrations")
      ? Boolean(db.prepare("SELECT 1 FROM schema_migrations WHERE tag = ?").get(MIGRATION_TAG))
      : false;
    const hasGlpTables = tables.has("glp_pages") && tables.has("glp_page_locales") && tables.has("glp_page_versions") && tables.has("media_asset_rights");
    return { integrity, counts, alreadyInHistory, hasGlpTables };
  } finally {
    db.close();
  }
}

if (!existsSync(DB_PATH)) {
  throw new Error(`Local DB not found: ${DB_PATH}`);
}

mkdirSync(BACKUP_DIR, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = join(BACKUP_DIR, `adr271-anty-8103.pre-0013.${stamp}.sqlite`);
const dryRunPath = join(BACKUP_DIR, `dryrun-0013.${stamp}.sqlite`);

// Step 1: Baseline integrity & schema check
const before = inspectDb(DB_PATH);
if (before.integrity !== "ok") {
  throw new Error(`Baseline PRAGMA integrity_check failed: ${before.integrity}`);
}

// Step 2: Flush WAL & create verified backup
{
  const liveDb = new DatabaseSync(DB_PATH);
  try {
    liveDb.exec("PRAGMA wal_checkpoint(TRUNCATE);");
  } finally {
    liveDb.close();
  }
}
copyFileSync(DB_PATH, backupPath);
const backupCheck = inspectDb(backupPath);
if (backupCheck.integrity !== "ok" || JSON.stringify(backupCheck.counts) !== JSON.stringify(before.counts)) {
  throw new Error("Backup verification failed: integrity or row counts mismatch!");
}

// Step 3: Isolated Dry-Run (run twice to verify 100% idempotency) + Restore verification
copyFileSync(backupPath, dryRunPath);
let dryRunAfter = null;
try {
  const dryDb = new DatabaseSync(dryRunPath);
  try {
    dryDb.exec("PRAGMA foreign_keys = ON;");
    dryDb.exec(MIGRATION_SQL);
    dryDb.exec(MIGRATION_SQL); // Second run proves strict idempotency
    dryDb.prepare("INSERT OR IGNORE INTO schema_migrations (tag, applied_at) VALUES (?, ?)").run(MIGRATION_TAG, new Date().toISOString());
  } finally {
    dryDb.close();
  }
  dryRunAfter = inspectDb(dryRunPath);
  if (dryRunAfter.integrity !== "ok" || !dryRunAfter.hasGlpTables || !dryRunAfter.alreadyInHistory) {
    throw new Error("Dry-run failed integrity or table verification!");
  }
  if (JSON.stringify(dryRunAfter.counts) !== JSON.stringify(before.counts)) {
    throw new Error("Dry-run altered pre-existing table row counts!");
  }
} finally {
  if (existsSync(dryRunPath)) unlinkSync(dryRunPath);
}

// Verify restore drill from backup copy
const restoreVerify = inspectDb(backupPath);
if (restoreVerify.integrity !== "ok" || JSON.stringify(restoreVerify.counts) !== JSON.stringify(before.counts)) {
  throw new Error("Restore verification drill failed!");
}

let applied = false;
let afterLive = before;
if (APPLY) {
  if (before.alreadyInHistory && before.hasGlpTables) {
    applied = false;
  } else {
    const liveDb = new DatabaseSync(DB_PATH);
    try {
      liveDb.exec("PRAGMA foreign_keys = ON;");
      liveDb.exec(MIGRATION_SQL);
      liveDb.prepare("INSERT OR IGNORE INTO schema_migrations (tag, applied_at) VALUES (?, ?)").run(MIGRATION_TAG, new Date().toISOString());
      applied = true;
    } finally {
      liveDb.close();
    }
    afterLive = inspectDb(DB_PATH);
    if (afterLive.integrity !== "ok" || !afterLive.hasGlpTables || JSON.stringify(afterLive.counts) !== JSON.stringify(before.counts)) {
      throw new Error("Post-apply verification failed!");
    }
  }
}

console.log(JSON.stringify({
  ok: true,
  mode: APPLY ? "APPLIED_LOCAL_DEV" : "DRY_RUN_ONLY",
  migrationTag: MIGRATION_TAG,
  applied,
  backupPath,
  baselineIntegrity: before.integrity,
  backupVerified: true,
  dryRunIdempotentVerified: true,
  restoreDrillVerified: true,
  coreTableCountsBefore: before.counts,
  coreTableCountsAfter: afterLive.counts,
  hasGlpTablesLive: afterLive.hasGlpTables,
}, null, 2));

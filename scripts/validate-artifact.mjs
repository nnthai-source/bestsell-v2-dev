import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const manifestPath = resolve(projectRoot, "dist/.openai/hosting.json");
const migration0Path = resolve(projectRoot, "dist/.openai/drizzle/0000_init_staging_orders.sql");
const migration1Path = resolve(projectRoot, "dist/.openai/drizzle/0001_add_order_fulfillment.sql");
const journalPath = resolve(projectRoot, "dist/.openai/drizzle/meta/_journal.json");
const storefrontPath = resolve(projectRoot, "dist/client/saas-ui/demos/ecommerce/index.html");
const adminPath = resolve(projectRoot, "dist/client/saas-ui/tenant-admin.html");

const [source, manifestRaw, migration0Sql, migration1Sql, journalRaw] = await Promise.all([
  readFile(workerPath, "utf8"),
  readFile(manifestPath, "utf8"),
  readFile(migration0Path, "utf8"),
  readFile(migration1Path, "utf8"),
  readFile(journalPath, "utf8"),
]);
await Promise.all([access(storefrontPath), access(adminPath)]);

const manifest = JSON.parse(manifestRaw);
assert.equal(manifest?.d1?.binding, "DB", "hosting.json must preserve d1.binding = DB");
assert.equal(manifest?.static, undefined, "Worker build must not define static in hosting.json");
assert.ok(manifest?.project_id, "hosting.json must preserve project_id");

const journal = JSON.parse(journalRaw);
assert.equal(journal?.dialect, "sqlite");
assert.ok(Array.isArray(journal?.entries) && journal.entries.length >= 2, "drizzle journal must list both 0000 and 0001 migrations");
assert.match(migration0Sql, /CREATE TABLE IF NOT EXISTS staging_orders/i);
assert.match(migration0Sql, /CREATE TABLE IF NOT EXISTS staging_sessions/i);
assert.match(migration1Sql, /ALTER TABLE staging_orders ADD COLUMN fulfillment_method/i);
assert.match(migration1Sql, /ALTER TABLE staging_orders ADD COLUMN shipping_fee_vnd/i);

const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

console.log("Artifact is valid ESM, exports default.fetch, includes D1 migration & dist/client/saas-ui assets");

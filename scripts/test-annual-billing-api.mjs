import {createSqliteD1Adapter} from './sqlite-d1-adapter.mjs';
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(process.argv[2] || process.cwd());
const worker = (await import(pathToFileURL(join(ROOT, "worker/index.js")))).default;

const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON;");
const drizzleDir = join(ROOT, "drizzle");
const journal = JSON.parse(readFileSync(join(drizzleDir, "meta/_journal.json"), "utf8"));
for (const { tag } of journal.entries) {
  db.exec(readFileSync(join(drizzleDir, tag + ".sql"), "utf8"));
}

const env = {
  DB: createSqliteD1Adapter(db),
  BESTSELL_OWNER_MOCVI_PASSWORD: "OwnerMocVi!AuthTest2026",
  BESTSELL_OWNER_AURASLEEP_PASSWORD: "OwnerAura!AuthTest2026",
  BESTSELL_EDITOR_MOCVI_PASSWORD: "EditorMocVi!AuthTest2026",
  BESTSELL_SALE1_MOCVI_PASSWORD: "Sale1MocVi!AuthTest2026",
  BESTSELL_SALE2_MOCVI_PASSWORD: "Sale2MocVi!AuthTest2026",
  BESTSELL_PLATFORM_ADMIN_PASSWORD: "PlatformAdmin!AuthTest2026",
};

const ORIGIN = "https://staging.bestsell.test";

async function req(path, { method = "GET", cookie = null, body = null, ua = "Chrome-Desktop-Test/125", ip = "203.0.113.10", extraHeaders = {}, envOverride = null } = {}) {
  const headers = {
    Origin: ORIGIN,
    "User-Agent": ua,
    ...extraHeaders,
  };
  if (cookie) headers.Cookie = cookie;
  if (body !== null) headers["Content-Type"] = "application/json";
  const reqEnv = {
    ...env,
    __LOCAL_TEST_CLIENT_IP_RESOLVER: () => ip,
    ...(envOverride || {}),
  };
  return await worker.fetch(
    new Request(ORIGIN + path, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    }),
    reqEnv,
    {}
  );
}

function cookieFrom(res) {
  const raw = res.headers.get("set-cookie") || "";
  return raw.split(";")[0];
}
async function login(email,password) {
  const response = await req("/api/auth/login",{method:"POST",body:{email,password}});
  assert.equal(response.status,200);
  return cookieFrom(response);
}
const owner = await login("owner.mocvi@staging.local",env.BESTSELL_OWNER_MOCVI_PASSWORD);
const admin = await login("admin@bestsell.local",env.BESTSELL_PLATFORM_ADMIN_PASSWORD);
const created = await req("/api/billing/invoices/create",{method:"POST",cookie:owner,body:{sku:"plan-starter-12m-v2"}});
assert.equal(created.status,201);
const {invoice} = await created.json();
assert.equal(invoice.amount_vnd,199000);
const approved = await req("/api/platform/reconciliation/approve",{method:"POST",cookie:admin,body:{invoiceId:invoice.id,bankRefCode:"QA-ANNUAL-STARTER",actualAmountVnd:199000}});
assert.equal(approved.status,200);
const overview = await (await req("/api/billing/overview",{cookie:owner})).json();
assert.equal(overview.subscription.planTier,"starter");
assert.equal(overview.credits.planRemaining,100);
console.log("PASS authenticated Worker API: create invoice, approve, verify owner entitlements and wallet.");

const tenant = invoice.tenant_id;
db.prepare("UPDATE tenant_credit_balances SET plan_credits_remaining=65 WHERE tenant_id=?").run(tenant);
db.prepare("UPDATE tenant_entitlements SET allow_custom_domain=1 WHERE tenant_id=?").run(tenant);
async function approveSku(sku, ref) {
  const created = await req("/api/billing/invoices/create", {method:"POST", cookie:owner, body:{sku}});
  assert.equal(created.status, 201);
  const {invoice} = await created.json();
  const approval = await req("/api/platform/reconciliation/approve", {method:"POST", cookie:admin,
    body:{invoiceId:invoice.id, bankRefCode:ref, actualAmountVnd:invoice.amount_vnd}});
  assert.equal(approval.status, 200);
}
await approveSku("plan-starter-12m-v2", "QA-RENEW");
assert.equal(db.prepare("SELECT allow_custom_domain FROM tenant_entitlements WHERE tenant_id=?").get(tenant).allow_custom_domain, 1);
await approveSku("plan-pro_agency-12m-v2", "QA-UPGRADE");
for (let read=0; read<2; read++) {
  const result = await (await req("/api/billing/overview",{cookie:owner})).json();
  assert.equal(result.credits.planRemaining,265);
  assert.equal(result.credits.planAllowance,300);
}
console.log("PASS renewal preserves custom access and upgrade credits only the 200 difference.");

db.prepare("UPDATE billing_invoices SET approved_at=CASE WHEN plan_tier='pro_agency' THEN '2012-01-01T00:00:00Z' ELSE '2010-01-01T00:00:00Z' END WHERE tenant_id=?").run(tenant);
for (const path of ["/api/media", "/api/tenant/products?storeId="+encodeURIComponent(tenant)]) {
  const denied = await req(path, {method:"POST",cookie:owner,body:{}});
  assert.equal(denied.status,403);
  assert.match(await denied.text(),/PLAN_EXPIRED/);
  assert.equal((await req(path,{cookie:owner})).status,200);
}
console.log("PASS expired paid plan blocks media and product writes and still permits reads.");

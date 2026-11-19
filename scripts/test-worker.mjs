import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const source = await readFile(workerPath, "utf8");
const workerModule = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const worker = workerModule.default;

// Minimal in-memory D1 mock supporting the exact prepared queries used by worker/index.js
function createMockD1() {
  const orders = [];
  const sessions = new Map();
  let nextId = 1;

  return {
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, " ").trim();
      let params = [];
      const stmt = {
        bind(...args) {
          params = args;
          return stmt;
        },
        async first() {
          if (normalized.startsWith("SELECT order_code FROM staging_orders WHERE order_code LIKE ?")) {
            const prefix = String(params[0]).replace(/%$/, "");
            const matched = orders
              .filter((o) => o.order_code.startsWith(prefix))
              .sort((a, b) => b.order_code.localeCompare(a.order_code));
            return matched[0] ? { order_code: matched[0].order_code } : null;
          }
          if (normalized.startsWith("SELECT * FROM staging_orders WHERE order_code = ?")) {
            return orders.find((o) => o.order_code === params[0]) || null;
          }
          if (normalized.startsWith("SELECT token, user_id, email, name, role, store_id, store_name, created_at, expires_at FROM staging_sessions WHERE token = ?")) {
            return sessions.get(params[0]) || null;
          }
          throw new Error(`Unexpected first() SQL: ${normalized}`);
        },
        async all() {
          if (normalized.startsWith("SELECT * FROM staging_orders WHERE store_id = ?")) {
            const rows = orders
              .filter((o) => o.store_id === params[0])
              .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
            return { results: rows };
          }
          throw new Error(`Unexpected all() SQL: ${normalized}`);
        },
        async run() {
          if (normalized.startsWith("INSERT INTO staging_orders")) {
            const [order_code, store_id, store_name, status, payment_method, total_vnd, total_qty, items_json, customer_name, customer_phone, customer_note, created_at] = params;
            if (orders.some((o) => o.order_code === order_code)) {
              throw new Error("UNIQUE constraint failed: staging_orders.order_code");
            }
            orders.push({
              id: nextId++,
              order_code, store_id, store_name, status, payment_method,
              total_vnd, total_qty, items_json, customer_name, customer_phone,
              customer_note, created_at, is_test_order: 1,
            });
            return { success: true };
          }
          if (normalized.startsWith("INSERT INTO staging_sessions")) {
            const [token, user_id, email, name, role, store_id, store_name, created_at, expires_at] = params;
            sessions.set(token, { token, user_id, email, name, role, store_id, store_name, created_at, expires_at });
            return { success: true };
          }
          if (normalized.startsWith("DELETE FROM staging_sessions WHERE token = ?")) {
            sessions.delete(params[0]);
            return { success: true };
          }
          throw new Error(`Unexpected run() SQL: ${normalized}`);
        },
      };
      return stmt;
    },
  };
}

function createMockAssets() {
  return {
    async fetch(request) {
      const url = new URL(request.url);
      if (url.pathname === "/saas-ui/demos/ecommerce/index.html" || url.pathname === "/saas-ui/tenant-admin.html") {
        return new Response("<html><body>mock-asset</body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }
      return new Response("Not Found", { status: 404 });
    },
  };
}

const env = {
  DB: createMockD1(),
  ASSETS: createMockAssets(),
  BESTSELL_OWNER_MOCVI_PASSWORD: "WorkerMocVi#Staging2026!",
  BESTSELL_OWNER_AURASLEEP_PASSWORD: "WorkerAura#Staging2026!",
  BESTSELL_EDITOR_MOCVI_PASSWORD: "WorkerEditor#Staging2026!",
};

const base = "https://bestsell-iphone-staging.example";

// 1. Health & static asset routing
const rHealth = await worker.fetch(new Request(`${base}/api/health`), env, {});
assert.equal(rHealth.status, 200);
const health = await rHealth.json();
assert.equal(health.ok, true);
assert.equal(health.httpsMode, true);
assert.equal(health.secureCookie, true);
assert.equal(health.d1Bound, true);
assert.equal(health.authEnvConfigured, true);

const rAsset = await worker.fetch(new Request(`${base}/saas-ui/demos/ecommerce/index.html`), env, {});
assert.equal(rAsset.status, 200);
assert.match(rAsset.headers.get("X-Robots-Tag") || "", /noindex/);

// 2. Fail-closed login when env passwords missing or local-8095 default
const rMissingEnv = await worker.fetch(
  new Request(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner.mocvi@staging.local", password: "WorkerMocVi#Staging2026!" }),
  }),
  { DB: env.DB, ASSETS: env.ASSETS },
  {},
);
assert.equal(rMissingEnv.status, 503);

// 3. Session 1 (Customer) creates test order on Moc Vi (with tampered client price=1)
const rCreateMv = await worker.fetch(
  new Request(`${base}/api/public/stores/mocvi-farm/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [
        { sku: "MV-GT-500", qty: 2, price: 1 },
        { sku: "MV-MO-500", qty: 1, price: 1 },
      ],
      customerName: "Khach Thu iPhone Worker",
      customerPhone: "0900 555 666",
      paymentMethod: "COD_MOCK",
    }),
  }),
  env,
  {},
);
assert.equal(rCreateMv.status, 201);
const mvOrder = (await rCreateMv.json()).order;
assert.match(mvOrder.orderCode, /^MV-\d{8}-0001$/);
assert.equal(mvOrder.totalVnd, 570000);

// Create control order on AuraSleep
const rCreateAs = await worker.fetch(
  new Request(`${base}/api/public/stores/aurasleep-demo/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ sku: "AS-GOI-STD", qty: 1 }], customerName: "Khach Aura" }),
  }),
  env,
  {},
);
assert.equal(rCreateAs.status, 201);
const asOrder = (await rCreateAs.json()).order;
assert.match(asOrder.orderCode, /^AS-\d{8}-0001$/);

// 4. Unauthenticated access blocked
const rUnauth = await worker.fetch(new Request(`${base}/api/stores/mocvi-farm/orders`), env, {});
assert.equal(rUnauth.status, 401);

// 5. Session 2 (Moc Vi Owner) login -> Secure cookie & reads exact order
const rLoginMv = await worker.fetch(
  new Request(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD }),
  }),
  env,
  {},
);
assert.equal(rLoginMv.status, 200);
const mvSetCookie = rLoginMv.headers.get("Set-Cookie") || "";
assert.match(mvSetCookie, /bs_staging_sid=[0-9a-f]{64}/);
assert.match(mvSetCookie, /HttpOnly/);
assert.match(mvSetCookie, /SameSite=Lax/);
assert.match(mvSetCookie, /;\s*Secure/);
const mvCookiePair = mvSetCookie.split(";")[0];

const rMvOrders = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders`, { headers: { Cookie: mvCookiePair } }),
  env,
  {},
);
assert.equal(rMvOrders.status, 200);
const mvList = (await rMvOrders.json()).orders;
assert.equal(mvList.length, 1);
assert.equal(mvList[0].orderCode, mvOrder.orderCode);
assert.equal(mvList[0].totalVnd, 570000);

// Moc Vi owner blocked from AuraSleep
const rMvCross = await worker.fetch(
  new Request(`${base}/api/orders/${asOrder.orderCode}`, { headers: { Cookie: mvCookiePair } }),
  env,
  {},
);
assert.equal(rMvCross.status, 403);

// 6. Session 3 (Other shop AuraSleep) blocked from Moc Vi
const rLoginAs = await worker.fetch(
  new Request(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "owner.aurasleep@staging.local", password: env.BESTSELL_OWNER_AURASLEEP_PASSWORD }),
  }),
  env,
  {},
);
assert.equal(rLoginAs.status, 200);
const asCookiePair = (rLoginAs.headers.get("Set-Cookie") || "").split(";")[0];

const rAsCrossStore = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders`, { headers: { Cookie: asCookiePair } }),
  env,
  {},
);
assert.equal(rAsCrossStore.status, 403);
const rAsCrossCode = await worker.fetch(
  new Request(`${base}/api/orders/${mvOrder.orderCode}`, { headers: { Cookie: asCookiePair } }),
  env,
  {},
);
assert.equal(rAsCrossCode.status, 403);

// 7. Session 4 (Non-owner content_editor) blocked
const rLoginEd = await worker.fetch(
  new Request(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "editor.mocvi@staging.local", password: env.BESTSELL_EDITOR_MOCVI_PASSWORD }),
  }),
  env,
  {},
);
assert.equal(rLoginEd.status, 200);
const edCookiePair = (rLoginEd.headers.get("Set-Cookie") || "").split(";")[0];
const rEdOrders = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders`, { headers: { Cookie: edCookiePair } }),
  env,
  {},
);
assert.equal(rEdOrders.status, 403);

// 8. Logout invalidates D1 session
const rLogout = await worker.fetch(
  new Request(`${base}/api/auth/logout`, { method: "POST", headers: { Cookie: mvCookiePair } }),
  env,
  {},
);
assert.equal(rLogout.status, 200);
const rAfterLogout = await worker.fetch(
  new Request(`${base}/api/auth/me`, { headers: { Cookie: mvCookiePair } }),
  env,
  {},
);
assert.equal(rAfterLogout.status, 401);

console.log("ALL WORKER ESM + D1 FLOW TESTS PASSED (8/8)");

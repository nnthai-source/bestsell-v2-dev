import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const source = await readFile(workerPath, "utf8");
const workerModule = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const worker = workerModule.default;

function createMockD1() {
  // Seed one legacy pre-0001 row (subtotal_vnd=0, shipping_fee_vnd=0, fulfillment_method='pickup', empty pickup_point_label)
  const orders = [
    {
      id: 1,
      order_code: "MV-20261118-0001",
      store_id: "mocvi-farm",
      store_name: "Mộc Vị Farm & Pantry",
      status: "NEW_TEST_ORDER",
      payment_method: "COD_MOCK",
      subtotal_vnd: 0,
      shipping_fee_vnd: 0,
      total_vnd: 165000,
      total_qty: 1,
      fulfillment_method: "pickup",
      pickup_point_id: "",
      pickup_point_label: "",
      delivery_address: "",
      items_json: JSON.stringify([{ sku: "MV-GT-500", name: "Giấm táo mèo lên men tự nhiên", label: "500ml", unitPriceVnd: 165000, qty: 1, lineTotalVnd: 165000 }]),
      customer_name: "Khách đơn cũ (Legacy DB)",
      customer_phone: "0900 000 001",
      customer_note: "",
      created_at: "2026-11-18T10:00:00.000Z",
      is_test_order: 1,
    },
  ];
  const sessions = new Map();
  const rateLimits = new Map();
  let nextId = 2;

  return {
    prepare(sql) {
      const normalized = sql.replace(/\s+/g, " ").trim();
      let params = [];
      const stmt = {
        bind(...args) { params = args; return stmt; },
        async first() {
          if (normalized.startsWith("SELECT name FROM sqlite_master")) {
            return null;
          }
          if (normalized.startsWith("INSERT INTO auth_rate_limits")) {
            const scopeKey = String(params[0]);
            const nowIso = String(params[1]);
            const maxAttempts = Number(params[3]);
            const windowCutoffIso = String(params[6]);
            const blockUntilIso = String(params[15]);
            const cur = rateLimits.get(scopeKey);
            let next;
            if (!cur) {
              next = { attempts: 1, window_started_at: nowIso, blocked_until: null };
            } else if (cur.blocked_until && cur.blocked_until > nowIso) {
              next = {
                attempts: cur.attempts > maxAttempts ? cur.attempts : maxAttempts + 1,
                window_started_at: cur.window_started_at,
                blocked_until: cur.blocked_until,
              };
            } else if ((cur.blocked_until && cur.blocked_until <= nowIso) || cur.window_started_at < windowCutoffIso) {
              next = { attempts: 1, window_started_at: nowIso, blocked_until: null };
            } else {
              const inc = cur.attempts + 1;
              next = {
                attempts: inc,
                window_started_at: cur.window_started_at,
                blocked_until: inc > maxAttempts ? blockUntilIso : null,
              };
            }
            rateLimits.set(scopeKey, next);
            return { ...next };
          }
          if (normalized.startsWith("SELECT order_code FROM staging_orders WHERE order_code LIKE ?")) {
            const prefix = String(params[0]).replace(/%$/, "");
            const matched = orders.filter((o) => o.order_code.startsWith(prefix)).sort((a, b) => b.order_code.localeCompare(a.order_code));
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
            const rows = orders.filter((o) => o.store_id === params[0]).sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id);
            return { results: rows };
          }
          throw new Error(`Unexpected all() SQL: ${normalized}`);
        },
        async run() {
          if (normalized.startsWith("INSERT INTO staging_orders")) {
            const [order_code, store_id, store_name, status, payment_method, subtotal_vnd, shipping_fee_vnd, total_vnd, total_qty, fulfillment_method, pickup_point_id, pickup_point_label, delivery_address, items_json, customer_name, customer_phone, customer_note, created_at] = params;
            if (orders.some((o) => o.order_code === order_code)) throw new Error("UNIQUE constraint failed");
            orders.push({
              id: nextId++,
              order_code, store_id, store_name, status, payment_method,
              subtotal_vnd, shipping_fee_vnd, total_vnd, total_qty,
              fulfillment_method, pickup_point_id, pickup_point_label, delivery_address,
              items_json, customer_name, customer_phone, customer_note, created_at, is_test_order: 1,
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
          if (normalized.startsWith("UPDATE staging_orders SET status = ? WHERE order_code = ? AND store_id = ?")) {
            const [nextStatus, orderCode, storeId] = params;
            const target = orders.find((o) => o.order_code === orderCode && o.store_id === storeId);
            if (target) target.status = nextStatus;
            return { success: true, meta: { changes: target ? 1 : 0 } };
          }
          throw new Error(`Unexpected run() SQL: ${normalized}`);
        },
      };
      return stmt;
    },
  };
}

const env = {
  DB: createMockD1(),
  ASSETS: {
    async fetch(req) {
      const p = new URL(req.url).pathname;
      if (p === "/saas-ui/demos/ecommerce/index.html" || p === "/saas-ui/tenant-admin.html") {
        return new Response("<html>ok</html>", { status: 200, headers: { "Content-Type": "text/html" } });
      }
      return new Response("Not Found", { status: 404 });
    },
  },
  BESTSELL_OWNER_MOCVI_PASSWORD: "WorkerMocVi#Staging2026!",
  BESTSELL_OWNER_AURASLEEP_PASSWORD: "WorkerAura#Staging2026!",
  BESTSELL_EDITOR_MOCVI_PASSWORD: "WorkerEditor#Staging2026!",
};

const base = "https://bestsell-iphone-staging.example";

// 1. Pickup order (free, custom fake pickup point mocvi-q3)
const rPickup = await worker.fetch(
  new Request(`${base}/api/public/stores/mocvi-farm/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ sku: "MV-GT-500", qty: 2, price: 1 }],
      fulfillmentMethod: "pickup",
      pickupPointId: "mocvi-q3",
      shippingFeeVnd: 99999,
      customerName: "Khach Pickup",
    }),
  }),
  env,
  {},
);
assert.equal(rPickup.status, 201);
const pickupOrd = (await rPickup.json()).order;
assert.equal(pickupOrd.fulfillmentMethod, "pickup");
assert.equal(pickupOrd.pickupPointId, "mocvi-q3");
assert.equal(pickupOrd.subtotalVnd, 330000);
assert.equal(pickupOrd.shippingFeeVnd, 0);
assert.equal(pickupOrd.totalVnd, 330000);

// 2. Delivery order (required address, server enforces 30,000 VND fee ignoring client shippingFeeVnd=0)
const rDelivery = await worker.fetch(
  new Request(`${base}/api/public/stores/mocvi-farm/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ sku: "MV-MO-500", qty: 1 }],
      fulfillmentMethod: "delivery",
      deliveryAddress: "25 Đường Hoa Cúc, P. An Lợi, TP.HCM (Giả lập)",
      shippingFeeVnd: 0,
      customerName: "Khach Delivery",
    }),
  }),
  env,
  {},
);
assert.equal(rDelivery.status, 201);
const delivOrd = (await rDelivery.json()).order;
assert.equal(delivOrd.fulfillmentMethod, "delivery");
assert.equal(delivOrd.subtotalVnd, 240000);
assert.equal(delivOrd.shippingFeeVnd, 30000);
assert.equal(delivOrd.totalVnd, 270000);
assert.equal(delivOrd.deliveryAddress, "25 Đường Hoa Cúc, P. An Lợi, TP.HCM (Giả lập)");

// 3. Delivery missing address -> 400 MISSING_DELIVERY_ADDRESS
const rMissingAddr = await worker.fetch(
  new Request(`${base}/api/public/stores/mocvi-farm/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ sku: "MV-MO-500", qty: 1 }],
      fulfillmentMethod: "delivery",
      deliveryAddress: "   ",
    }),
  }),
  env,
  {},
);
assert.equal(rMissingAddr.status, 400);
assert.equal((await rMissingAddr.json()).code, "MISSING_DELIVERY_ADDRESS");

// 4. Invalid fulfillment method & invalid pickup point -> 400
const rBadMethod = await worker.fetch(
  new Request(`${base}/api/public/stores/mocvi-farm/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ sku: "MV-GT-250", qty: 1 }], fulfillmentMethod: "drone" }),
  }),
  env,
  {},
);
assert.equal(rBadMethod.status, 400);

const rBadPoint = await worker.fetch(
  new Request(`${base}/api/public/stores/mocvi-farm/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ sku: "MV-GT-250", qty: 1 }], fulfillmentMethod: "pickup", pickupPointId: "invalid-pt" }),
  }),
  env,
  {},
);
assert.equal(rBadPoint.status, 400);

// 5. Legacy client payload (no fulfillmentMethod sent) -> still 201 pickup, 0 fee
const rLegacyClient = await worker.fetch(
  new Request(`${base}/api/public/stores/mocvi-farm/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ sku: "MV-GT-250", qty: 1 }], customerName: "Legacy Client" }),
  }),
  env,
  {},
);
assert.equal(rLegacyClient.status, 201);
const legacyClientOrd = (await rLegacyClient.json()).order;
assert.equal(legacyClientOrd.fulfillmentMethod, "pickup");
assert.equal(legacyClientOrd.shippingFeeVnd, 0);
assert.equal(legacyClientOrd.totalVnd, 95000);

// 6. Owner Moc Vi reads pickup, delivery, legacy-client AND legacy-DB row; AuraSleep & editor blocked
const rLoginMv = await worker.fetch(
  new Request(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD }),
  }),
  env,
  {},
);
assert.equal(rLoginMv.status, 200);
const mvSetCookie = rLoginMv.headers.get("Set-Cookie") || "";
assert.match(mvSetCookie, /;\s*Secure/);
const mvCk = mvSetCookie.split(";")[0];

const rMvOrders = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders`, { headers: { Cookie: mvCk } }),
  env,
  {},
);
assert.equal(rMvOrders.status, 200);
const mvOrders = (await rMvOrders.json()).orders;
assert.equal(mvOrders.length, 4);
const legacyDbRow = mvOrders.find((o) => o.orderCode === "MV-20261118-0001");
assert.ok(legacyDbRow, "legacy DB row must remain readable");
assert.equal(legacyDbRow.subtotalVnd, 165000);
assert.equal(legacyDbRow.shippingFeeVnd, 0);
assert.equal(legacyDbRow.totalVnd, 165000);
assert.equal(legacyDbRow.fulfillmentMethod, "pickup");

const rLoginAs = await worker.fetch(
  new Request(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ email: "owner.aurasleep@staging.local", password: env.BESTSELL_OWNER_AURASLEEP_PASSWORD }),
  }),
  env,
  {},
);
const asCk = (rLoginAs.headers.get("Set-Cookie") || "").split(";")[0];
const rCross = await worker.fetch(
  new Request(`${base}/api/orders/${delivOrd.orderCode}`, { headers: { Cookie: asCk } }),
  env,
  {},
);
assert.equal(rCross.status, 403);

// 7. Order status updates (owner store-scoped, legacy DB compatible, cross-tenant/role/unauth/CSRF blocked)
// 7a. Unauthenticated PATCH -> 401
const rPatchUnauth = await worker.fetch(
  new Request(`${base}/api/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "CONFIRMED" }),
  }),
  env,
  {},
);
assert.equal(rPatchUnauth.status, 401);

// 7b. Editor role PATCH -> 403 FORBIDDEN_ROLE
const rLoginEd = await worker.fetch(
  new Request(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ email: "editor.mocvi@staging.local", password: env.BESTSELL_EDITOR_MOCVI_PASSWORD }),
  }),
  env,
  {},
);
assert.equal(rLoginEd.status, 200);
const edCk = (rLoginEd.headers.get("Set-Cookie") || "").split(";")[0];

const rPatchEditor = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { Cookie: edCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "CONFIRMED" }),
  }),
  env,
  {},
);
assert.equal(rPatchEditor.status, 403);
assert.equal((await rPatchEditor.json()).code, "FORBIDDEN_ROLE");

// 7c. Cross-tenant owner (AuraSleep) PATCH on Moc Vi order -> 403 CROSS_TENANT_FORBIDDEN (both routes)
const rPatchCrossOrder = await worker.fetch(
  new Request(`${base}/api/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { Cookie: asCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "CANCELLED" }),
  }),
  env,
  {},
);
assert.equal(rPatchCrossOrder.status, 403);
assert.equal((await rPatchCrossOrder.json()).code, "CROSS_TENANT_FORBIDDEN");

const rPatchCrossStore = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { Cookie: asCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "CANCELLED" }),
  }),
  env,
  {},
);
assert.equal(rPatchCrossStore.status, 403);
assert.equal((await rPatchCrossStore.json()).code, "CROSS_TENANT_FORBIDDEN");

// 7d. Cross-origin / cross-site CSRF blocked -> 403
const rPatchBadOrigin = await worker.fetch(
  new Request(`${base}/api/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { Cookie: mvCk, "Content-Type": "application/json", Origin: "https://evil.example" },
    body: JSON.stringify({ status: "CONFIRMED" }),
  }),
  env,
  {},
);
assert.equal(rPatchBadOrigin.status, 403);
assert.equal((await rPatchBadOrigin.json()).code, "INVALID_ORIGIN");

// 7e. Invalid status -> 400 INVALID_ORDER_STATUS; missing order -> 404 ORDER_NOT_FOUND
const rPatchInvalid = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { Cookie: mvCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "INVALID_STATE" }),
  }),
  env,
  {},
);
assert.equal(rPatchInvalid.status, 400);
assert.equal((await rPatchInvalid.json()).code, "INVALID_ORDER_STATUS");

const rPatchNotFound = await worker.fetch(
  new Request(`${base}/api/orders/MV-99999999-9999/status`, {
    method: "PATCH",
    headers: { Cookie: mvCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "CONFIRMED" }),
  }),
  env,
  {},
);
assert.equal(rPatchNotFound.status, 404);
assert.equal((await rPatchNotFound.json()).code, "ORDER_NOT_FOUND");

// 7f. Owner Moc Vi updates new delivery order & legacy DB order -> 200 and persisted
const rPatchOk1 = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { Cookie: mvCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "CONFIRMED" }),
  }),
  env,
  {},
);
assert.equal(rPatchOk1.status, 200);
assert.equal((await rPatchOk1.json()).order.status, "CONFIRMED");

const rPatchOk2 = await worker.fetch(
  new Request(`${base}/api/orders/${delivOrd.orderCode}/status`, {
    method: "PATCH",
    headers: { Cookie: mvCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "COMPLETED" }),
  }),
  env,
  {},
);
assert.equal(rPatchOk2.status, 200);
assert.equal((await rPatchOk2.json()).order.status, "COMPLETED");

const rPatchLegacy = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders/MV-20261118-0001/status`, {
    method: "PATCH",
    headers: { Cookie: mvCk, "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({ status: "PACKING" }),
  }),
  env,
  {},
);
assert.equal(rPatchLegacy.status, 200);
const updatedLegacy = (await rPatchLegacy.json()).order;
assert.equal(updatedLegacy.status, "PACKING");
assert.equal(updatedLegacy.subtotalVnd, 165000);
assert.equal(updatedLegacy.shippingFeeVnd, 0);
assert.equal(updatedLegacy.fulfillmentMethod, "pickup");

const rVerifyAfterPatch = await worker.fetch(
  new Request(`${base}/api/stores/mocvi-farm/orders`, { headers: { Cookie: mvCk } }),
  env,
  {},
);
assert.equal(rVerifyAfterPatch.status, 200);
const updatedList = (await rVerifyAfterPatch.json()).orders;
assert.equal(updatedList.find((o) => o.orderCode === delivOrd.orderCode)?.status, "COMPLETED");
assert.equal(updatedList.find((o) => o.orderCode === "MV-20261118-0001")?.status, "PACKING");

console.log("ALL FULFILLMENT + LEGACY + ISOLATION + STATUS UPDATE WORKER TESTS PASSED");

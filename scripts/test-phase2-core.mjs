/**
 * Phase 2 Core Architectural Test Suite
 * Tests:
 * 1. Tenant Isolation (401 when unauthenticated, 403 when cross-tenant)
 * 2. Inventory Ledger & Idempotency (Atomic Inflow, Idempotency replay, WAC)
 * 3. Public Catalog Realtime Sync & DTO Projection Sanitization
 */

import { DatabaseSync } from 'node:sqlite';
import { ensureCommerceCatalogTables, handleCommerceCatalogApi } from '../worker/shared/commerce-catalog.js';

async function runTests() {
  console.log('=== RUNNING BESTSELL PHASE 2 ARCHITECTURAL TEST SUITE ===\n');
  const db = new DatabaseSync(':memory:');
  const env = { DB: {
    prepare: (sql) => {
      return {
        bind: (...params) => ({
          first: async () => {
            const stmt = db.prepare(sql);
            return stmt.get(...params) || null;
          },
          all: async () => {
            const stmt = db.prepare(sql);
            const results = stmt.all(...params);
            return { results };
          },
          run: async () => {
            const stmt = db.prepare(sql);
            return stmt.run(...params);
          }
        }),
        run: async () => {
          return db.prepare(sql).run();
        }
      };
    }
  }};

  await ensureCommerceCatalogTables(env.DB);

  // Setup mock session provider
  let mockSession = null;
  const mockGetSession = async () => mockSession;

  let passed = 0;
  let failed = 0;

  function assert(condition, desc) {
    if (condition) {
      console.log(`  [PASS] ${desc}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${desc}`);
      failed++;
    }
  }

  // --- TEST CA 1: TENANT ISOLATION ---
  console.log('--- TEST 1: TENANT ISOLATION ---');
  // 1.1 Unauthenticated mutating request -> 401
  mockSession = null;
  const reqUnauth = new Request('http://localhost/api/tenant/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storeId: 'shophongto', name: 'Hack Category' })
  });
  const resUnauth = await handleCommerceCatalogApi(reqUnauth, env, new URL(reqUnauth.url), mockGetSession);
  assert(resUnauth.status === 401, 'Unauthenticated POST /api/tenant/categories rejected with 401');

  // 1.2 Cross-Tenant Access (Shop B trying to mutate Shop A) -> 403
  mockSession = { user_id: 'usr-b', store_id: 'shop_test_b', role: 'tenant_owner' };
  const reqCross = new Request('http://localhost/api/tenant/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storeId: 'shophongto', name: 'Unauthorized Category' })
  });
  const resCross = await handleCommerceCatalogApi(reqCross, env, new URL(reqCross.url), mockGetSession);
  assert(resCross.status === 403, 'Cross-tenant mutation (Shop B modifying Shop A) rejected with 403');

  // 1.3 Same-Tenant Access -> 201 Created
  mockSession = { user_id: 'usr-ht', store_id: 'shophongto', role: 'tenant_owner' };
  const reqAuth = new Request('http://localhost/api/tenant/categories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storeId: 'shophongto', name: 'Nước hoa Tết 2026' })
  });
  const resAuth = await handleCommerceCatalogApi(reqAuth, env, new URL(reqAuth.url), mockGetSession);
  assert(resAuth.status === 201, 'Authorized owner can create category on their own shop (201 Created)');

  // --- TEST CA 2: INVENTORY INFLOW & IDEMPOTENCY ---
  console.log('\n--- TEST 2: INVENTORY INFLOW & IDEMPOTENCY ---');
  // Setup test product
  const reqCreateProd = new Request('http://localhost/api/tenant/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      storeId: 'shophongto',
      name: 'Yến sào Thượng Hạng',
      sku: 'SKU-YEN-01',
      price: 1500000,
      stock: 10
    })
  });
  await handleCommerceCatalogApi(reqCreateProd, env, new URL(reqCreateProd.url), mockGetSession);

  // Set initial cost
  await env.DB.prepare('UPDATE tenant_products SET cost_price = 800000, weighted_avg_cost = 800000 WHERE sku = ? AND store_id = ?')
    .bind('SKU-YEN-01', 'shophongto').run();

  // Inflow 10 items @ 1,000,000 VND
  // Expected WAC: ((10 * 800k) + (10 * 1000k)) / 20 = 900,000 VND. Next stock = 20.
  const idempotencyKey = 'idem-test-tx-001';
  const reqInflow1 = new Request('http://localhost/api/tenant/inventory/inflow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      storeId: 'shophongto',
      sku: 'SKU-YEN-01',
      qty: 10,
      unit_cost_vnd: 1000000,
      idempotency_key: idempotencyKey,
      note: 'Nhập lô hàng tết 1'
    })
  });
  const resInflow1 = await handleCommerceCatalogApi(reqInflow1, env, new URL(reqInflow1.url), mockGetSession);
  const dataInflow1 = await resInflow1.json();
  assert(resInflow1.status === 201 && !dataInflow1.replayed, 'Inflow 1 created successfully (201)');
  assert(dataInflow1.transaction.running_stock === 20, 'Running stock increased from 10 to 20');
  assert(dataInflow1.transaction.weighted_avg_cost_vnd === 900000, 'Weighted Average Cost correctly calculated as 900,000 VND');

  // Replay exact same request with same idempotency_key
  const reqInflowReplay = new Request('http://localhost/api/tenant/inventory/inflow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      storeId: 'shophongto',
      sku: 'SKU-YEN-01',
      qty: 10,
      unit_cost_vnd: 1000000,
      idempotency_key: idempotencyKey,
      note: 'Nhập lô hàng tết 1'
    })
  });
  const resInflowReplay = await handleCommerceCatalogApi(reqInflowReplay, env, new URL(reqInflowReplay.url), mockGetSession);
  const dataReplay = await resInflowReplay.json();
  assert(resInflowReplay.status === 200 && dataReplay.replayed === true, 'Replay with same idempotency_key returned 200 OK (replayed: true)');
  assert(dataReplay.transaction.running_stock === 20, 'Stock did not duplicate on idempotency replay (remained 20)');

  // Verify DB product state
  const prodInDb = await env.DB.prepare('SELECT stock, cost_price, weighted_avg_cost FROM tenant_products WHERE sku = ? AND store_id = ?')
    .bind('SKU-YEN-01', 'shophongto').first();
  assert(prodInDb.stock === 20, 'Database product stock is exactly 20');
  assert(prodInDb.weighted_avg_cost === 900000, 'Database product weighted_avg_cost is exactly 900,000 VND');

  // --- TEST CA 3: PUBLIC CATALOG & DTO PROJECTION SANITIZATION ---
  console.log('\n--- TEST 3: PUBLIC CATALOG & SANITIZATION ---');
  const t0 = Date.now();
  const reqCatalog = new Request('http://localhost/api/tenant/catalog?storeId=shophongto', { method: 'GET' });
  const resCatalog = await handleCommerceCatalogApi(reqCatalog, env, new URL(reqCatalog.url), null);
  const dataCatalog = await resCatalog.json();
  const latency = Date.now() - t0;

  assert(resCatalog.status === 200 && dataCatalog.ok, `Catalog returned 200 OK (latency: ${latency}ms)`);
  assert(Array.isArray(dataCatalog.products) && dataCatalog.products.length > 0, 'Catalog contains formatted products');

  const sampleProd = dataCatalog.products.find(p => p.sku === 'SKU-YEN-01');
  assert(sampleProd !== undefined, 'Sample product found in public catalog');
  assert(sampleProd.price === 1500000 && sampleProd.stock === 20, 'Public price and stock are correctly projected');
  assert(sampleProd.cost_price === undefined, 'cost_price is strictly SANITIZED and omitted from public response');
  assert(sampleProd.weighted_avg_cost === undefined, 'weighted_avg_cost is strictly SANITIZED and omitted from public response');

  console.log(`\n=== RESULTS: ${passed} PASSED, ${failed} FAILED ===`);
  if (failed > 0) process.exit(1);
}

runTests().catch(e => {
  console.error('Fatal test error:', e);
  process.exit(1);
});

import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { reconcileBillingInvoice, billingOffer } from "../worker/shared/billing-reconciliation.js";

console.log("=== BẮT ĐẦU KIỂM THỬ ĐỘC LẬP TỪ PHÍA ANTI ===");

// 1. Test billingOffer catalog validation
assert.equal(billingOffer({ sku: "topup-100" }, false)?.amountVnd, 10000);
assert.equal(billingOffer({ sku: "topup-100" }, false)?.creditsGrant, 100);
assert.equal(billingOffer({ sku: "test-topup" }, false), undefined, "test-topup must not be available when testEnabled is false");
assert.equal(billingOffer({ sku: "test-topup" }, true)?.amountVnd, 10000);
assert.equal(billingOffer({ type: "topup", amountVnd: 10000, creditsGrant: 100, walletTarget: "topup" }, false)?.sku, "topup-100");
console.log("✓ Test 1 Passed: billingOffer SKU & legacy field mapping correctly verified.");

// 2. Setup SQLite Fixture
const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../drizzle/0015_add_billing_invoices.sql", import.meta.url), "utf8"));
const db = {
  prepare(query) {
    const stmt = sql.prepare(query);
    return {
      bind: (...params) => ({
        run: () => stmt.run(...params),
        first: () => stmt.get(...params)
      })
    };
  },
  batch(statements) {
    sql.exec("BEGIN");
    try {
      const results = statements.map(s => s.run());
      sql.exec("COMMIT");
      return results;
    } catch (err) {
      sql.exec("ROLLBACK");
      throw err;
    }
  }
};

function createInvoice(id, code, amount = 10000, credits = 100, tier = null, target = "topup") {
  sql.prepare(`
    INSERT INTO billing_invoices (
      id, tenant_id, user_email, amount_vnd, transfer_code, qr_url,
      created_at, updated_at, credits_grant, plan_tier, wallet_target, status
    ) VALUES (?, ?, 'shop@test.vn', ?, ?, 'https://vietqr.example', 'now', 'now', ?, ?, ?, 'pending')
  `).run(id, "tenant_" + id, amount, code, credits, tier, target);
  return sql.prepare("SELECT * FROM billing_invoices WHERE id = ?").get(id);
}

// 3. Test Mandatory Case 1: Manual Approval first -> Webhook arrives second for 10.000d
{
  const inv = createInvoice("inv_001", "BS111111", 10000, 100);
  const paymentManual = { bankRefCode: "MB12345678", actualAmountVnd: 10000, actor: "admin@bestsell.vn" };
  const paymentWebhook = { bankRefCode: "MB12345678", actualAmountVnd: 10000, actor: "sepay_webhook" };

  const res1 = await reconcileBillingInvoice(db, inv, paymentManual);
  assert.equal(res1.status, 200, "Manual approval must succeed");

  const invAfterManual = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_001'").get();
  assert.equal(invAfterManual.status, "approved");
  assert.equal(invAfterManual.bank_ref_code, "MB12345678");

  const balance1 = sql.prepare("SELECT topup_credits_remaining FROM tenant_credit_balances WHERE tenant_id = 'tenant_inv_001'").get();
  assert.equal(balance1.topup_credits_remaining, 100, "Balance must be 100 credits");

  // Webhook arrives for same invoice and same bankRefCode
  const res2 = await reconcileBillingInvoice(db, invAfterManual, paymentWebhook);
  assert.equal(res2.status, 200, "Webhook replay must return 200");
  assert.equal(res2.alreadyApproved, true, "Webhook replay must flag alreadyApproved: true");

  const balance2 = sql.prepare("SELECT topup_credits_remaining FROM tenant_credit_balances WHERE tenant_id = 'tenant_inv_001'").get();
  assert.equal(balance2.topup_credits_remaining, 100, "Balance MUST REMAIN 100, no double credit!");
}
console.log("✓ Test 2 Passed: Manual approval first -> Webhook replay second (Idempotent: credits granted strictly once).");

// 4. Test Mandatory Case 2: Webhook arrives first -> Manual approval attempted second
{
  const inv = createInvoice("inv_002", "BS222222", 10000, 100);
  const paymentWebhook = { bankRefCode: "MB87654321", actualAmountVnd: 10000, actor: "sepay_webhook" };
  const paymentManual = { bankRefCode: "MB87654321", actualAmountVnd: 10000, actor: "admin@bestsell.vn" };

  const res1 = await reconcileBillingInvoice(db, inv, paymentWebhook);
  assert.equal(res1.status, 200);

  const invAfterWebhook = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_002'").get();
  const res2 = await reconcileBillingInvoice(db, invAfterWebhook, paymentManual);
  assert.equal(res2.status, 200);
  assert.equal(res2.alreadyApproved, true);

  const balance = sql.prepare("SELECT topup_credits_remaining FROM tenant_credit_balances WHERE tenant_id = 'tenant_inv_002'").get();
  assert.equal(balance.topup_credits_remaining, 100, "Balance must remain exactly 100");
}
console.log("✓ Test 3 Passed: Webhook arrives first -> Manual approval second (Idempotent: credits granted strictly once).");

// 5. Test Underpayment (Sai số tiền thiếu)
{
  const inv = createInvoice("inv_003", "BS333333", 10000, 100);
  const underPayment = { bankRefCode: "MB99999999", actualAmountVnd: 5000, actor: "sepay_webhook" };

  const res = await reconcileBillingInvoice(db, inv, underPayment);
  assert.equal(res.status, 409, "Underpayment must return 409 conflict");

  const invAfter = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_003'").get();
  assert.equal(invAfter.status, "manual_review", "Status must become manual_review");
  assert.equal(invAfter.actual_amount_vnd, 5000);

  const balance = sql.prepare("SELECT * FROM tenant_credit_balances WHERE tenant_id = 'tenant_inv_003'").get();
  assert.equal(balance, undefined, "No credits should be created for underpayment!");
}
console.log("✓ Test 4 Passed: Underpayment properly flagged as manual_review with zero credits granted.");

// 6. Test Bank Ref Code Reuse on a DIFFERENT invoice
{
  const inv = createInvoice("inv_004", "BS444444", 10000, 100);
  // Re-using MB12345678 which was approved for inv_001
  const reusedPayment = { bankRefCode: "MB12345678", actualAmountVnd: 10000, actor: "attacker" };
  const res = await reconcileBillingInvoice(db, inv, reusedPayment);
  assert.equal(res.status, 409, "Reusing already approved bankRefCode on a different invoice must be rejected");

  const invAfter = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_004'").get();
  assert.equal(invAfter.status, "pending", "Invoice must stay pending");
}
console.log("✓ Test 5 Passed: Bank ref code reuse across different invoices strictly rejected (SQL NOT EXISTS guard).");

// 7. Test Plan Tier renewal without subscription adapter -> 503
{
  const invPlan = createInvoice("inv_005", "BS555555", 199000, 0, "starter", "plan");
  const res = await reconcileBillingInvoice(db, invPlan, { bankRefCode: "MBPLAN123", actualAmountVnd: 199000, actor: "admin" });
  assert.equal(res.status, 503, "Plan renewal without adapter must return 503");
  assert.match(res.message, /kết nối bộ gia hạn thuê bao/i);
}
console.log("✓ Test 6 Passed: Plan tier returns 503 graceful waiting state as specified in handoff.");

console.log("\nALL 6 ANTI QA RECONCILIATION AUDIT TESTS PASSED 100%!");



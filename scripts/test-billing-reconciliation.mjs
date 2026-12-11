import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { billingOffer, paidTermStatus, reconcileBillingInvoice, settlePlanSubscription } from "../worker/shared/billing-reconciliation.js";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../drizzle/0015_add_billing_invoices.sql", import.meta.url), "utf8"));
const db = {
  prepare(query) {
    const stmt = sql.prepare(query);
    return { bind: (...params) => ({ run: () => stmt.run(...params), first: () => stmt.get(...params) }) };
  },
  batch(statements) {
    sql.exec("BEGIN");
    try {
      const results = statements.map(stmt => stmt.run());
      sql.exec("COMMIT");
      return results;
    } catch (error) {
      sql.exec("ROLLBACK");
      throw error;
    }
  }
};
function fixture(id) {
  sql.prepare("INSERT INTO billing_invoices(id,tenant_id,user_email,amount_vnd,transfer_code,qr_url,created_at,updated_at,credits_grant) VALUES(?,?,'demo@example.test',10000,?,'fixture','now','now',100)").run(id,id,id);
  return sql.prepare("SELECT * FROM billing_invoices WHERE id=?").get(id);
}
for (const [first, second] of [["admin","webhook"],["webhook","admin"]]) {
  const invoice = fixture(first);
  const payment = {bankRefCode:"TEST-"+first,actualAmountVnd:10000,actor:first};
  assert.equal((await reconcileBillingInvoice(db, invoice, payment)).status,200);
  assert.equal((await reconcileBillingInvoice(db, invoice, {...payment,actor:second})).alreadyApproved,true);
  assert.equal(sql.prepare("SELECT topup_credits_remaining FROM tenant_credit_balances WHERE tenant_id=?").get(first).topup_credits_remaining,100);
  assert.equal((await reconcileBillingInvoice(db, fixture(first+"-duplicate"), payment)).status,409);
}
const wrong = fixture("wrong");
assert.equal((await reconcileBillingInvoice(db,wrong,{bankRefCode:"TEST-WRONG",actualAmountVnd:9000,actor:"test"})).status,409);
assert.equal(sql.prepare("SELECT status FROM billing_invoices WHERE id='wrong'").get().status,"manual_review");
console.log("PASS: manual then webhook fixture, reverse order, reference reuse across invoices, underpayment review.");

for (const tag of ["0012_add_tenant_entitlements", "0018_plans_entitlements_and_quotas"]) {
  sql.exec(readFileSync(new URL("../drizzle/" + tag + ".sql", import.meta.url), "utf8"));
}

for (const [tier, price, allowance] of [["starter",199000,100], ["pro_agency",399000,300], ["enterprise",999000,1000]]) {
  const offer = billingOffer({sku: "plan-" + tier + "-12m-v2"}, false);
  assert.equal(offer.amountVnd, price);
  assert.equal(offer.durationMonths, 12);
  const tenant = "annual-" + tier;
  sql.prepare("INSERT INTO billing_invoices(id,tenant_id,user_email,invoice_type,amount_vnd,plan_tier,duration_months,wallet_target,transfer_code,qr_url,created_at,updated_at) " +
    "VALUES(?,?,'fixture@example.test','plan_renewal',?,?,?,'plan',?,'fixture','now','now')").run(tenant,tenant,price,tier,offer.durationMonths,tenant);
  const invoice = sql.prepare("SELECT * FROM billing_invoices WHERE id=?").get(tenant);
  const payment = {bankRefCode: "FIXTURE-" + tier, actualAmountVnd: price, actor: "test-admin"};
  const settle = ({invoice, payment}) => settlePlanSubscription(db, invoice, payment, (db, id, input) =>
    db.prepare("INSERT INTO tenant_entitlements(tenant_id,plan_tier,updated_at) SELECT ?,?,'now' WHERE changes()=1")
      .bind(id,input.planTier));
  assert.equal((await reconcileBillingInvoice(db,invoice,payment,settle)).status,200);
  assert.equal(sql.prepare("SELECT plan_tier FROM tenant_entitlements WHERE tenant_id=?").get(tenant).plan_tier,tier);
  assert.equal(sql.prepare("SELECT plan_credits_remaining FROM tenant_credit_balances WHERE tenant_id=?").get(tenant).plan_credits_remaining,allowance);
  sql.prepare("UPDATE tenant_credit_balances SET plan_credits_remaining=7 WHERE tenant_id=?").run(tenant);
  assert.equal((await reconcileBillingInvoice(db,invoice,{...payment,actor:"test-webhook"},settle)).alreadyApproved,true);
  assert.equal(sql.prepare("SELECT plan_credits_remaining FROM tenant_credit_balances WHERE tenant_id=?").get(tenant).plan_credits_remaining,7);
}
console.log("PASS: all three annual plans settle at their catalog price and replay preserves consumed credits.");

{
  const rows = [{ tenant_id: "grace-14d", plan_tier: "starter", duration_months: 12, approved_at: "2026-01-01T00:00:00.000Z" }];
  const termEnd = Date.parse("2027-01-01T00:00:00.000Z");
  assert.equal(paidTermStatus(rows, "grace-14d", "starter", termEnd - 1000).status, "active");
  assert.equal(paidTermStatus(rows, "grace-14d", "starter", termEnd + 13 * 86400000).status, "grace");
  assert.equal(paidTermStatus(rows, "grace-14d", "starter", termEnd + 14 * 86400000).status, "expired");
  assert.equal(paidTermStatus(rows, "grace-14d", "starter", termEnd).graceEndsAt, "2027-01-15T00:00:00.000Z");
  console.log("PASS: paid subscription grace period lasts 14 days after term expiry.");
}

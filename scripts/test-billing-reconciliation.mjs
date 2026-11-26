import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { reconcileBillingInvoice } from "../worker/shared/billing-reconciliation.js";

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

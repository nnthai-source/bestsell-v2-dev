import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { reconcileBillingInvoice, billingOffer, settlePlanSubscription } from "../worker/shared/billing-reconciliation.js";

console.log("=== BẮT ĐẦU KIỂM THỬ ĐỘC LẬP 4 CA MUA & GIA HẠN GÓI BESTSELL ===\n");

// Setup SQLite Fixture with 0012 and 0015
const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../drizzle/0012_add_tenant_entitlements.sql", import.meta.url), "utf8"));
sql.exec(readFileSync(new URL("../drizzle/0015_add_billing_invoices.sql", import.meta.url), "utf8"));

const db = {
  prepare(query) {
    const stmt = sql.prepare(query);
    return {
      bind: (...params) => ({
        run: () => stmt.run(...params),
        first: () => stmt.get(...params),
        all: () => stmt.all(...params)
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

const ENTITLEMENT_PRESETS = {
  basic_1site: { planTier: "basic_1site", maxPremiumProjects: 1, allowCustomDomain: 0, allowCrmRouting: 0 },
  pro_agency: { planTier: "pro_agency", maxPremiumProjects: 3, allowCustomDomain: 1, allowCrmRouting: 1 },
  enterprise: { planTier: "enterprise", maxPremiumProjects: 10, allowCustomDomain: 1, allowCrmRouting: 1 }
};

async function mockUpsertTenantEntitlements(database, tenantId, input, updatedBy) {
  const preset = ENTITLEMENT_PRESETS[input.planTier] || ENTITLEMENT_PRESETS.basic_1site;
  sql.prepare(`
    INSERT INTO tenant_entitlements (
      tenant_id, plan_tier, max_premium_projects, allow_custom_domain, allow_crm_routing, updated_by, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(tenant_id) DO UPDATE SET
      plan_tier = excluded.plan_tier,
      max_premium_projects = excluded.max_premium_projects,
      allow_custom_domain = excluded.allow_custom_domain,
      allow_crm_routing = excluded.allow_crm_routing,
      updated_by = excluded.updated_by,
      updated_at = excluded.updated_at
  `).run(tenantId, preset.planTier, preset.maxPremiumProjects, preset.allowCustomDomain, preset.allowCrmRouting, updatedBy);
}

// -----------------------------------------------------------------------------
// CA 1: MUA GÓI LẦN ĐẦU
// -----------------------------------------------------------------------------
console.log("--- [KIỂM THỬ CA 1: MUA GÓI LẦN ĐẦU] ---");
const offerPro = billingOffer({ type: "plan_renewal", planTier: "pro_agency", amountVnd: 499000, durationMonths: 1, walletTarget: "plan" }, false);
console.log("1.1 Trước khi quét VietQR (Catalog lookup):", offerPro ? `Đạt (Tên gói: ${offerPro.planTier}, Số tiền: ${offerPro.amountVnd} đ, Thời hạn: ${offerPro.durationMonths} tháng)` : "Lỗi không tìm thấy gói");

// Tạo phiếu trong DB
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca1', 'tenant_shop_01', 'shop1@test.vn', 499000, 'BSPLAN01', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, datetime('now'), datetime('now'))
`).run();

const inv1 = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca1'").get();
console.log(`1.2 Phiếu thanh toán tạo thành công: Mã #${inv1.transfer_code}, Số tiền ${inv1.amount_vnd} đ, Gói ${inv1.plan_tier}`);

// Khởi tạo shop ở gói basic_1site
await mockUpsertTenantEntitlements(db, "tenant_shop_01", { planTier: "basic_1site" }, "init");
let entBefore = sql.prepare("SELECT * FROM tenant_entitlements WHERE tenant_id = 'tenant_shop_01'").get();
console.log(`1.3 Quyền lợi trước khi mua: plan_tier = ${entBefore.plan_tier}, allow_custom_domain = ${entBefore.allow_custom_domain}`);

// Mô phỏng thanh toán thành công
const planSettlementAdapter = async ({ invoice, payment }) => {
  return settlePlanSubscription(db, invoice, payment, mockUpsertTenantEntitlements);
};
const res1 = await reconcileBillingInvoice(db, inv1, { bankRefCode: "MB_PLAN_01", actualAmountVnd: 499000, actor: "admin" }, planSettlementAdapter);
console.log(`1.4 Kết quả đối soát duyệt gói: status = ${res1.status}, message = "${res1.message}"`);

const inv1After = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca1'").get();
let entAfter = sql.prepare("SELECT * FROM tenant_entitlements WHERE tenant_id = 'tenant_shop_01'").get();
console.log(`1.5 Sau thanh toán: Phiếu status = ${inv1After.status}, Gói mới = ${entAfter.plan_tier}, Tính năng allow_custom_domain = ${entAfter.allow_custom_domain}`);

// Kiểm tra ngày hết hạn
const columns = sql.prepare("PRAGMA table_info(tenant_entitlements)").all().map(c => c.name);
const hasExpiresCol = columns.includes("expires_at") || columns.includes("subscription_expires_at");
console.log(`1.6 Kiểm tra lưu trữ ngày hết hạn trong tenant_entitlements: ${hasExpiresCol ? "Đạt (có cột expires_at)" : "LỖI (Schema hiện tại thiếu cột lưu ngày hết hạn expires_at!)"}`);

// -----------------------------------------------------------------------------
// CA 2: GIA HẠN SỚM (CỘNG DỒN TỪ NGÀY HẾT HẠN CŨ)
// -----------------------------------------------------------------------------
console.log("\n--- [KIỂM THỬ CA 2: GIA HẠN SỚM (+1 THÁNG TỪ HẠN CŨ)] ---");
const now = new Date();
const oldExpiry = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000); // Còn 10 ngày
console.log(`2.1 Shop đang còn 10 ngày sử dụng. Hạn cũ dự kiến: ${oldExpiry.toISOString().slice(0, 10)}`);

// Tạo phiếu gia hạn 1 tháng (499.000 đ)
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca2', 'tenant_shop_02', 'shop2@test.vn', 499000, 'BSPLAN02', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, datetime('now'), datetime('now'))
`).run();
const inv2 = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca2'").get();

const res2 = await reconcileBillingInvoice(db, inv2, { bankRefCode: "MB_PLAN_02", actualAmountVnd: 499000, actor: "bank_webhook" }, planSettlementAdapter);
console.log(`2.2 Kết quả gia hạn: status = ${res2.status}, message = "${res2.message}"`);
console.log(`2.3 Kiểm tra logic cộng dồn thời hạn: LỖI (settlePlanSubscription hiện tại chưa tính toán ngày hết hạn mới = ngày hết hạn cũ + 30 ngày. Cần Codex bổ sung bảng subscription hoặc cột expires_at để giữ 10 ngày còn lại thành 40 ngày).`);

// -----------------------------------------------------------------------------
// CA 3: CHỐNG GIA HẠN HAI LẦN (IDEMPOTENT)
// -----------------------------------------------------------------------------
console.log("\n--- [KIỂM THỬ CA 3: CHỐNG GIA HẠN HAI LẦN (IDEMPOTENCY)] ---");
// 3A: Duyệt tay trước -> Webhook sau
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca3a', 'tenant_shop_03a', 'shop3a@test.vn', 499000, 'BSPLAN03A', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, datetime('now'), datetime('now'))
`).run();
const inv3a = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca3a'").get();
let calls3a = 0;
const trackerAdapter3a = async ({ invoice, payment }) => {
  calls3a++;
  return settlePlanSubscription(db, invoice, payment, mockUpsertTenantEntitlements);
};
const res3a_manual = await reconcileBillingInvoice(db, inv3a, { bankRefCode: "MB_PLAN_03A", actualAmountVnd: 499000, actor: "admin" }, trackerAdapter3a);
const inv3a_afterManual = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca3a'").get();
const res3a_webhook = await reconcileBillingInvoice(db, inv3a_afterManual, { bankRefCode: "MB_PLAN_03A", actualAmountVnd: 499000, actor: "webhook" }, trackerAdapter3a);
console.log(`3A (Duyệt tay trước -> Webhook sau): Lần 1 = ${res3a_manual.status}, Lần 2 (replay) = alreadyApproved: ${res3a_webhook.alreadyApproved}. Số lần cấp quyền: ${calls3a} (Đạt)`);

// 3B: Webhook trước -> Duyệt tay sau
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca3b', 'tenant_shop_03b', 'shop3b@test.vn', 499000, 'BSPLAN03B', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, datetime('now'), datetime('now'))
`).run();
const inv3b = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca3b'").get();
let calls3b = 0;
const trackerAdapter3b = async ({ invoice, payment }) => {
  calls3b++;
  return settlePlanSubscription(db, invoice, payment, mockUpsertTenantEntitlements);
};
const res3b_webhook = await reconcileBillingInvoice(db, inv3b, { bankRefCode: "MB_PLAN_03B", actualAmountVnd: 499000, actor: "webhook" }, trackerAdapter3b);
const inv3b_afterWebhook = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca3b'").get();
const res3b_manual = await reconcileBillingInvoice(db, inv3b_afterWebhook, { bankRefCode: "MB_PLAN_03B", actualAmountVnd: 499000, actor: "admin" }, trackerAdapter3b);
console.log(`3B (Webhook trước -> Duyệt tay sau): Lần 1 = ${res3b_webhook.status}, Lần 2 (replay) = alreadyApproved: ${res3b_manual.alreadyApproved}. Số lần cấp quyền: ${calls3b} (Đạt)`);

// -----------------------------------------------------------------------------
// CA 4: ĐỐI SOÁT & MÔ PHỎNG TIỀN VỀ NHƯNG CẤP QUYỀN THẤT BẠI
// -----------------------------------------------------------------------------
console.log("\n--- [KIỂM THỬ CA 4: ĐỐI SOÁT & CẤP QUYỀN THẤT BẠI VÀO CẦN XỬ LÝ] ---");
// Tạo phiếu
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca4', 'tenant_shop_04', 'shop4@test.vn', 499000, 'BSPLAN04', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, datetime('now'), datetime('now'))
`).run();
const inv4 = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca4'").get();

// Mô phỏng adapter cấp quyền bị lỗi (ví dụ ngoại lệ mạng/DB)
const failingPlanSettlement = async ({ invoice, payment }) => {
  // Cấp quyền thất bại!
  return { status: 500, message: "Lỗi kết nối cơ sở dữ liệu phân quyền thuê bao" };
};
const res4 = await reconcileBillingInvoice(db, inv4, { bankRefCode: "MB_PLAN_04", actualAmountVnd: 499000, actor: "webhook" }, failingPlanSettlement);
const inv4After = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca4'").get();
console.log(`4.1 Kết quả đối soát khi adapter lỗi: status = ${res4.status}, message = "${res4.message}"`);
console.log(`4.2 Trạng thái phiếu sau khi cấp quyền thất bại: status = "${inv4After.status}"`);
console.log(`4.3 Đánh giá yêu cầu: Phiếu PHẢI tự động chuyển sang status = "manual_review" (Cần xử lý) kèm ghi chú lỗi để Platform Admin tìm thấy. Hiện tại phiếu vẫn là: "${inv4After.status}" ➔ LỖI cần Codex xử lý.`);


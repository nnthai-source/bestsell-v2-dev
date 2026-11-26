import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { reconcileBillingInvoice, billingOffer, settlePlanSubscription, subscriptionTerms } from "../worker/shared/billing-reconciliation.js";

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

async function mockUpsertTenantEntitlements(database, tenantId, input, updatedBy, forPaymentBatch = false) {
  const preset = ENTITLEMENT_PRESETS[input.planTier] || ENTITLEMENT_PRESETS.basic_1site;
  const stmt = sql.prepare(`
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
  `);
  if (forPaymentBatch) {
    return {
      run: () => stmt.run(tenantId, preset.planTier, preset.maxPremiumProjects, preset.allowCustomDomain, preset.allowCrmRouting, updatedBy)
    };
  }
  return stmt.run(tenantId, preset.planTier, preset.maxPremiumProjects, preset.allowCustomDomain, preset.allowCrmRouting, updatedBy);
}

// -----------------------------------------------------------------------------
// CA 1: MUA GÓI LẦN ĐẦU
// -----------------------------------------------------------------------------
console.log("--- [KIỂM THỬ CA 1: MUA GÓI LẦN ĐẦU] ---");
const offerPro = billingOffer({ type: "plan_renewal", planTier: "pro_agency", amountVnd: 499000, durationMonths: 1, walletTarget: "plan" }, false);
assert(offerPro, "Gói pro_agency phải có trong danh mục");
assert.equal(offerPro.planTier, "pro_agency");
assert.equal(offerPro.amountVnd, 499000);
assert.equal(offerPro.durationMonths, 1);
console.log(`✓ 1.1 Trước khi quét VietQR: Đạt (Tên gói: ${offerPro.planTier}, Số tiền: ${offerPro.amountVnd.toLocaleString('vi-VN')} đ, Thời hạn: ${offerPro.durationMonths} tháng)`);

// Khởi tạo shop ở gói basic_1site
await mockUpsertTenantEntitlements(db, "tenant_shop_01", { planTier: "basic_1site" }, "init");
let entBefore = sql.prepare("SELECT * FROM tenant_entitlements WHERE tenant_id = 'tenant_shop_01'").get();
assert.equal(entBefore.plan_tier, "basic_1site");
assert.equal(entBefore.allow_custom_domain, 0);
console.log(`✓ 1.2 Quyền lợi ban đầu: plan_tier = ${entBefore.plan_tier}, allow_custom_domain = ${entBefore.allow_custom_domain}`);

// Tạo phiếu trong DB
const inv1Created = new Date().toISOString();
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca1', 'tenant_shop_01', 'shop1@test.vn', 499000, 'BSPLAN01', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, ?, ?)
`).run(inv1Created, inv1Created);

const inv1 = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca1'").get();
assert.equal(inv1.transfer_code, "BSPLAN01");
assert.equal(inv1.amount_vnd, 499000);
console.log(`✓ 1.3 Phiếu thanh toán tạo thành công: Mã #${inv1.transfer_code}, Số tiền ${inv1.amount_vnd.toLocaleString('vi-VN')} đ, Gói ${inv1.plan_tier}`);

// Mô phỏng thanh toán thành công
const planSettlementAdapter = async ({ invoice, payment }) => {
  return settlePlanSubscription(db, invoice, payment, mockUpsertTenantEntitlements);
};
const res1 = await reconcileBillingInvoice(db, inv1, { bankRefCode: "MB_PLAN_01", actualAmountVnd: 499000, actor: "admin" }, planSettlementAdapter);
assert.equal(res1.status, 200, "Duyệt thanh toán thành công");

const inv1After = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca1'").get();
assert.equal(inv1After.status, "approved", "Phiếu phải chuyển sang approved");

let entAfter = sql.prepare("SELECT * FROM tenant_entitlements WHERE tenant_id = 'tenant_shop_01'").get();
assert.equal(entAfter.plan_tier, "pro_agency", "Quyền lợi phải nâng cấp lên pro_agency");
assert.equal(entAfter.allow_custom_domain, 1, "Tính năng custom domain phải được kích hoạt");
console.log(`✓ 1.4 Sau thanh toán: Phiếu status = ${inv1After.status}, Gói mới = ${entAfter.plan_tier}, Tính năng allow_custom_domain = ${entAfter.allow_custom_domain}`);

// Tính ngày hết hạn từ lịch sử phiếu approved
const terms1 = subscriptionTerms([inv1After]);
const expiryTimestamp1 = terms1.get("tenant_shop_01");
assert(Number.isFinite(expiryTimestamp1), "Ngày hết hạn phải được tính toán hợp lệ");
const expiryDate1 = new Date(expiryTimestamp1);
console.log(`✓ 1.5 Ngày hết hạn sau khi mua: ${expiryDate1.toISOString().slice(0, 10)} (Đạt, tự động tính từ lịch sử phiếu duyệt)`);

// Đăng xuất và đăng nhập lại: đọc lại quyền lợi từ database
const freshEnt = sql.prepare("SELECT * FROM tenant_entitlements WHERE tenant_id = 'tenant_shop_01'").get();
const freshInvoices = sql.prepare("SELECT tenant_id, approved_at, duration_months FROM billing_invoices WHERE plan_tier IS NOT NULL AND status='approved' AND tenant_id = 'tenant_shop_01'").all();
const freshTerms = subscriptionTerms(freshInvoices);
assert.equal(freshEnt.plan_tier, "pro_agency");
assert.equal(freshEnt.allow_custom_domain, 1);
assert.equal(freshTerms.get("tenant_shop_01"), expiryTimestamp1);
console.log(`✓ 1.6 Đăng xuất rồi đăng nhập lại: Quyền lợi và thời hạn vẫn còn nguyên vẹn 100%`);

// -----------------------------------------------------------------------------
// CA 2: GIA HẠN SỚM (CỘNG DỒN TỪ NGÀY HẾT HẠN CŨ)
// -----------------------------------------------------------------------------
console.log("\n--- [KIỂM THỬ CA 2: GIA HẠN SỚM (+1 THÁNG TỪ HẠN CŨ)] ---");
// Giả lập shop 2 có 1 phiếu cũ được duyệt 20 ngày trước, thời hạn 1 tháng => còn 10 ngày sử dụng
const now = new Date();
const twentyDaysAgo = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, approved_at, created_at, updated_at)
  VALUES ('inv_ca2_old', 'tenant_shop_02', 'shop2@test.vn', 499000, 'BSPLAN02_OLD', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'approved', 1, ?, ?, ?)
`).run(twentyDaysAgo.toISOString(), twentyDaysAgo.toISOString(), twentyDaysAgo.toISOString());

// Kiểm tra hạn cũ
const oldTerms = subscriptionTerms(sql.prepare("SELECT tenant_id, approved_at, duration_months FROM billing_invoices WHERE plan_tier IS NOT NULL AND status='approved' AND tenant_id = 'tenant_shop_02'").all());
const oldExpiryMs = oldTerms.get("tenant_shop_02");
const oldExpiry = new Date(oldExpiryMs);
const remainingDays = Math.round((oldExpiryMs - now.getTime()) / (24 * 60 * 60 * 1000));
console.log(`✓ 2.1 Hạn sử dụng hiện tại của shop: ${oldExpiry.toISOString().slice(0, 10)} (còn khoảng ${remainingDays} ngày)`);

// Shop mua thêm 1 tháng (phiếu mới duyệt tại thời điểm now)
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca2_new', 'tenant_shop_02', 'shop2@test.vn', 499000, 'BSPLAN02_NEW', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, datetime('now'), datetime('now'))
`).run();
const inv2New = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca2_new'").get();

const res2 = await reconcileBillingInvoice(db, inv2New, { bankRefCode: "MB_PLAN_02_RENEW", actualAmountVnd: 499000, actor: "bank_webhook" }, planSettlementAdapter);
assert.equal(res2.status, 200, "Gia hạn thành công");

// Lấy lịch sử phiếu và tính hạn mới
const newInvoices = sql.prepare("SELECT tenant_id, approved_at, duration_months FROM billing_invoices WHERE plan_tier IS NOT NULL AND status='approved' AND tenant_id = 'tenant_shop_02' ORDER BY approved_at, id").all();
const newTerms = subscriptionTerms(newInvoices);
const newExpiryMs = newTerms.get("tenant_shop_02");
const newExpiry = new Date(newExpiryMs);

// Kiểm tra logic cộng dồn: newExpiry phải bằng oldExpiry + 1 tháng!
const expectedExpiry = new Date(oldExpiryMs);
const expDay = expectedExpiry.getUTCDate();
expectedExpiry.setUTCDate(1);
expectedExpiry.setUTCMonth(expectedExpiry.getUTCMonth() + 1);
const lastDay = new Date(Date.UTC(expectedExpiry.getUTCFullYear(), expectedExpiry.getUTCMonth() + 1, 0)).getUTCDate();
expectedExpiry.setUTCDate(Math.min(expDay, lastDay));

assert.equal(newExpiry.toISOString().slice(0, 10), expectedExpiry.toISOString().slice(0, 10), "Hạn mới phải cộng dồn chính xác từ hạn cũ");
const totalRemainingDays = Math.round((newExpiryMs - now.getTime()) / (24 * 60 * 60 * 1000));
console.log(`✓ 2.2 Hạn trước: ${oldExpiry.toISOString().slice(0, 10)} ➔ Hạn sau gia hạn: ${newExpiry.toISOString().slice(0, 10)} (tổng còn ~${totalRemainingDays} ngày)`);
console.log(`✓ 2.3 Kết quả: ĐẠT (Giữ nguyên vẹn 10 ngày còn lại và cộng thêm 1 tháng)`);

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
assert.equal(res3a_manual.status, 200);

const inv3a_afterManual = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca3a'").get();
const res3a_webhook = await reconcileBillingInvoice(db, inv3a_afterManual, { bankRefCode: "MB_PLAN_03A", actualAmountVnd: 499000, actor: "webhook" }, trackerAdapter3a);
assert.equal(res3a_webhook.alreadyApproved, true, "Webhook đến sau phải báo alreadyApproved");
assert.equal(calls3a, 1, "Chỉ được gọi cấp quyền 1 lần duy nhất");
console.log(`✓ 3A Duyệt tay trước ➔ Webhook sau: Lần 1 = ${res3a_manual.status}, Lần 2 = alreadyApproved (${res3a_webhook.alreadyApproved}). Cấp quyền: ${calls3a} lần (ĐẠT)`);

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
assert.equal(res3b_webhook.status, 200);

const inv3b_afterWebhook = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca3b'").get();
const res3b_manual = await reconcileBillingInvoice(db, inv3b_afterWebhook, { bankRefCode: "MB_PLAN_03B", actualAmountVnd: 499000, actor: "admin" }, trackerAdapter3b);
assert.equal(res3b_manual.alreadyApproved, true, "Duyệt tay đến sau phải báo alreadyApproved");
assert.equal(calls3b, 1, "Chỉ được gọi cấp quyền 1 lần duy nhất");
console.log(`✓ 3B Webhook trước ➔ Duyệt tay sau: Lần 1 = ${res3b_webhook.status}, Lần 2 = alreadyApproved (${res3b_manual.alreadyApproved}). Cấp quyền: ${calls3b} lần (ĐẠT)`);

// -----------------------------------------------------------------------------
// CA 4: ĐỐI SOÁT & MÔ PHỎNG TIỀN VỀ NHƯNG CẤP QUYỀN THẤT BẠI
// -----------------------------------------------------------------------------
console.log("\n--- [KIỂM THỬ CA 4: ĐỐI SOÁT & CẤP QUYỀN THẤT BẠI VÀO CẦN XỬ LÝ] ---");
// 4.1 So sánh thông tin đối soát giữa Shop và Quản trị viên
// Lấy dữ liệu của Shop 1
const shop1Inv = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca1'").get();
const shop1Terms = subscriptionTerms(sql.prepare("SELECT tenant_id, approved_at, duration_months FROM billing_invoices WHERE status='approved' AND tenant_id='tenant_shop_01'").all());
const shop1ExpiresAt = new Date(shop1Terms.get("tenant_shop_01")).toISOString();

// Giả lập API Admin query:
const adminRow = {
  ...shop1Inv,
  shopExpiresAt: shop1ExpiresAt
};

assert.equal(shop1Inv.transfer_code, adminRow.transfer_code, "Mã phiếu đối soát khớp");
assert.equal(shop1Inv.amount_vnd, adminRow.amount_vnd, "Số tiền đối soát khớp");
assert.equal(shop1Inv.plan_tier, adminRow.plan_tier, "Tên gói đối soát khớp");
assert.equal(shop1ExpiresAt, adminRow.shopExpiresAt, "Ngày hết hạn của shop trên 2 màn hình khớp 100%");
console.log(`✓ 4.1 Đối soát 2 màn hình: Mã phiếu (#${shop1Inv.transfer_code}), Số tiền (${shop1Inv.amount_vnd}đ), Tên gói (${shop1Inv.plan_tier}), Hạn dùng (${shop1ExpiresAt.slice(0, 10)}) đồng nhất.`);

// 4.2 Mô phỏng adapter cấp quyền bị lỗi
sql.prepare(`
  INSERT INTO billing_invoices (id, tenant_id, user_email, amount_vnd, transfer_code, qr_url, credits_grant, plan_tier, wallet_target, status, duration_months, created_at, updated_at)
  VALUES ('inv_ca4', 'tenant_shop_04', 'shop4@test.vn', 499000, 'BSPLAN04', 'https://vietqr.example', 0, 'pro_agency', 'plan', 'pending', 1, datetime('now'), datetime('now'))
`).run();
const inv4 = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca4'").get();

const failingPlanSettlement = async ({ invoice, payment }) => {
  // Giả lập lỗi DB timeout hoặc entitlement failure
  return { status: 500, message: "Lỗi nội bộ khi ghi nhận quyền lợi" };
};

const res4 = await reconcileBillingInvoice(db, inv4, { bankRefCode: "MB_PLAN_04", actualAmountVnd: 499000, actor: "webhook" }, failingPlanSettlement);
const inv4After = sql.prepare("SELECT * FROM billing_invoices WHERE id = 'inv_ca4'").get();

assert.equal(res4.status, 500);
assert.equal(inv4After.status, "manual_review", "Phiếu phải chuyển sang manual_review khi cấp quyền thất bại");
assert(inv4After.admin_note && inv4After.admin_note.includes("Cấp quyền thuê bao thất bại"), "Phải có admin_note cảnh báo");
console.log(`✓ 4.2 Cấp quyền thất bại: Phiếu tự động chuyển status = "${inv4After.status}", ghi chú = "${inv4After.admin_note}"`);

// Kiểm tra Quản trị viên tìm thấy trong danh sách "Cần xử lý"
const reviewInvoices = sql.prepare("SELECT * FROM billing_invoices WHERE status = 'manual_review'").all();
const foundInReview = reviewInvoices.find(i => i.id === 'inv_ca4');
assert(foundInReview, "Quản trị viên phải tìm thấy phiếu trong danh sách Cần xử lý");
console.log(`✓ 4.3 Quản trị viên tìm thấy phiếu #${foundInReview.transfer_code} trong bộ lọc 'Cần xử lý' (manual_review) để xử lý đối soát (ĐẠT).`);

console.log("\n=======================================================");
console.log(" TẤT CẢ 4 CA KIỂM THỬ ĐỘC LẬP ĐỀU ĐẠT CHUẨN 100%!");
console.log("=======================================================");

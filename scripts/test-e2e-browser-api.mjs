import { spawn } from "node:child_process";

const serverProc = spawn(process.execPath, ["scripts/serve-local-8103.mjs"], { stdio: "inherit" });
serverProc.on("error", err => { console.error("Server error:", err); process.exit(1); });

await new Promise(r => setTimeout(r, 2000));

try {
  const BASE = "http://127.0.0.1:8103";

  async function apiCall(path, options = {}) {
    const res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "Origin": BASE,
        "Referer": `${BASE}/saas-ui/login.html`,
        ...options.headers
      }
    });
    const setCookie = res.headers.get("set-cookie");
    const json = await res.json().catch(() => null);
    return { status: res.status, headers: res.headers, setCookie, data: json };
  }

  console.log("=== BƯỚC 1: ĐĂNG NHẬP SHOP TEST (shop.qa@bestsell.vn) ===");
  const loginRes = await apiCall("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "shop.qa@bestsell.vn", password: "MatKhauManh@2026" })
  });
  console.log("1.1 Login Status:", loginRes.status, loginRes.data?.ok ? "OK" : loginRes.data);
  const cookieMatch = loginRes.setCookie ? loginRes.setCookie.split(";")[0] : null;

  console.log("\n=== BƯỚC 2: SHOP XEM GÓI THUÊ BAO VÀ HẠN DÙNG (/api/billing/overview) ===");
  const overview1 = await apiCall("/api/billing/overview", {
    headers: { Cookie: cookieMatch }
  });
  console.log("2.1 Billing Overview Status:", overview1.status);
  console.log("2.2 Subscription Details:", overview1.data?.subscription);
  const shopExpiry1 = overview1.data?.subscription?.renewsAt;
  const shopPlan1 = overview1.data?.subscription?.planTier;

  console.log("\n=== BƯỚC 3: ĐĂNG XUẤT (LOGOUT) ===");
  const logoutRes = await apiCall("/api/auth/logout", {
    method: "POST",
    headers: { Cookie: cookieMatch }
  });
  console.log("3.1 Logout Status:", logoutRes.status, logoutRes.data?.ok ? "OK" : logoutRes.data);

  const overviewUnauth = await apiCall("/api/billing/overview", {
    headers: { Cookie: cookieMatch }
  });
  console.log("3.2 Overview sau khi đăng xuất (chặn truy cập):", overviewUnauth.status === 401 ? "Đạt (401 Unauthorized)" : overviewUnauth.status);

  console.log("\n=== BƯỚC 4: ĐĂNG NHẬP LẠI VÀ XÁC NHẬN QUYỀN LỢI/HẠN DÙNG ===");
  const reloginRes = await apiCall("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "shop.qa@bestsell.vn", password: "MatKhauManh@2026" })
  });
  const reloginCookie = reloginRes.setCookie ? reloginRes.setCookie.split(";")[0] : null;
  console.log("4.1 Đăng nhập lại Status:", reloginRes.status, "Cookie mới:", reloginCookie ? "OK" : "Missing");

  const overview2 = await apiCall("/api/billing/overview", {
    headers: { Cookie: reloginCookie }
  });
  console.log("4.2 Subscription sau khi đăng nhập lại:", overview2.data?.subscription);
  const shopExpiry2 = overview2.data?.subscription?.renewsAt;
  const shopPlan2 = overview2.data?.subscription?.planTier;

  if (shopPlan1 === shopPlan2 && shopExpiry1 === shopExpiry2 && shopExpiry1) {
    console.log("4.3 KẾT LUẬN: ĐẠT! Quyền lợi và ngày hết hạn duy trì 100% nguyên vẹn sau khi đăng xuất/đăng nhập lại.");
  } else {
    console.error("4.3 KẾT LUẬN: LỖI! Dữ liệu không khớp:", { shopPlan1, shopPlan2, shopExpiry1, shopExpiry2 });
    process.exit(1);
  }

  console.log("\n=== BƯỚC 5: ĐĂNG NHẬP PLATFORM ADMIN VÀ ĐỐI SOÁT 2 MÀN HÌNH ===");
  const adminLoginRes = await apiCall("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "admin.qa@bestsell.vn", password: "MatKhauManh@2026" })
  });
  const adminCookie = adminLoginRes.setCookie ? adminLoginRes.setCookie.split(";")[0] : null;
  console.log("5.1 Admin Login Status:", adminLoginRes.status, "Cookie:", adminCookie ? "OK" : "Missing");

  const adminInvoices = await apiCall("/api/platform/reconciliation/invoices", {
    headers: { Cookie: adminCookie }
  });
  console.log("5.2 Admin Invoices Status:", adminInvoices.status, "KPIs:", adminInvoices.data?.kpis);

  const invApproved = (adminInvoices.data?.invoices || []).find(i => i.transfer_code === "BSPLAN_QA01");
  const invReview = (adminInvoices.data?.invoices || []).find(i => i.transfer_code === "BSPLAN_QA02");

  console.log("\n5.3 SO SÁNH ĐỐI SOÁT:");
  console.log("• Phiếu duyệt #BSPLAN_QA01:");
  console.log("  - Shop Overview: Plan =", shopPlan2, "| Expiry =", shopExpiry2);
  console.log("  - Admin View:    Plan =", invApproved?.plan_tier, "| ShopExpiresAt =", invApproved?.shopExpiresAt, "| Status =", invApproved?.status);
  const matchApproved = invApproved && invApproved.plan_tier === shopPlan2 && invApproved.shopExpiresAt === shopExpiry2;
  console.log("  ➔ Kết quả đối soát phiếu gói:", matchApproved ? "ĐẠT (Khớp 100%)" : "KHÔNG KHỚP");

  console.log("• Phiếu lỗi cấp quyền #BSPLAN_QA02:");
  console.log("  - Trạng thái:", invReview?.status, "(kỳ vọng manual_review)");
  console.log("  - Ghi chú admin:", invReview?.admin_note);
  const matchReview = invReview && invReview.status === "manual_review" && invReview.admin_note?.includes("thất bại");
  console.log("  ➔ Kết quả phân loại Cần xử lý:", matchReview ? "ĐẠT (Xuất hiện trong manual_review)" : "KHÔNG KHỚP");

  if (!matchApproved || !matchReview) {
    process.exit(1);
  }
} finally {
  serverProc.kill();
}

# BestSell V2 — Checklist Chuẩn Bị Phát Hành (Local vs Production)

Tài liệu gom gọn các hạng mục chuẩn bị phát hành đã kiểm chứng cục bộ, các phụ thuộc hạ tầng/nhà cung cấp chưa thể xác minh từ local, và danh sách quyết định sản phẩm cần Chủ dự án chốt một lần trước Go-Live.

---

## 1. Hạng mục đã hoàn thiện & chứng minh bằng kiểm thử cục bộ

Tất cả đã được xác minh trên Worker + DB SQLite D1 cô lập (`scripts/test-release-preflight.mjs`, `scripts/test-seo-routes.mjs`, `scripts/test-*.mjs`) và trên local `http://127.0.0.1:8111` dưới `CSP_MODE=enforce` mà không phá luồng staging:

| Hạng mục | Cơ chế trong mã nguồn | Bằng chứng kiểm thử cục bộ |
|---|---|---|
| **CSP thực thi (`CSP_MODE=enforce`)** | `worker/security/headers.js` phân tách profile `api` / `glp` / `admin` / `public`, cấm `unsafe-eval`, `script-src 'self'`. | Toàn bộ trang SaaS lõi, Auth, Account, Platform Admin, Tenant Admin, Builder, Commerce, Media DAM, Studio BĐS, Cổng BĐS, Kho mẫu, Trang chủ, Mộc Vị và nhóm demo BĐS đạt `0` inline `<script>`, `0` `on*=`, `0` lỗi CSP/JS. |
| **Tắt hộp thư staging (`ALLOW_STAGING_EMAIL_OUTBOX=0`)** | `sendTransactionalEmail` xóa `action_url` và thay nội dung bằng `[Redacted in production mode: ...]`; `/api/auth/staging-outbox` chặn `403`; `/api/platform/email-outbox` trả `actionUrl: null`. | Đã chứng minh trong `scripts/test-release-preflight.mjs` (cả chế độ staging giữ hoạt động lẫn chế độ production tắt sạch outbox). |
| **Tắt công tắc mock (`ALLOW_LOCAL_MOCK_DOMAIN_VERIFY=0`, `ALLOW_LOCAL_TRUSTED_HOST_HEADER=0`)** | `handleSiteDomainsApi` từ chối trường mock từ client (`403 MOCK_VERIFICATION_DISABLED`) và trả `501 DOMAIN_VERIFICATION_NOT_IMPLEMENTED` fail-closed; bỏ qua `X-BestSell-Trusted-Host` khi không có harness. | Đã chứng minh trong `scripts/test-release-preflight.mjs` và `scripts/test-adr271-2c-2d-3a.mjs`. |
| **Điều kiện MFA Admin (`REQUIRE_PLATFORM_ADMIN_MFA=1`)** | Cổng opt-in trong `handlePlatformAdminRoutes`: khi bật `=1`, chặn `403 ADMIN_MFA_REQUIRED` trên `/api/platform/*` (trừ `/api/platform/preflight` để xem hướng dẫn) nếu tài khoản `platform_admin` chưa bật TOTP (`mfa_enabled=1 AND mfa_secret IS NOT NULL`), ghi log `PLATFORM_MFA_REQUIRED_DENIED`. | Đã chứng minh trong `scripts/test-release-preflight.mjs` (staging mặc định không bị chặn; khi bật cờ `=1`: chặn `403` trước khi bật TOTP, mở `200` + `admin_totp_mfa=pass` sau khi bật TOTP). |
| **SEO & `/robots.txt`, `/sitemap.xml`** | Mặc định staging (`ALLOW_PUBLIC_SEO_INDEX !== "1"`): mọi trang trả `X-Robots-Tag: noindex, nofollow`, `/robots.txt` trả `Disallow: /`, `/sitemap.xml` trả `<urlset>` rỗng. Khi `ALLOW_PUBLIC_SEO_INDEX=1`: trang Public mở index, `/robots.txt` chặn toàn bộ `/api/`, `/auth`, `/account`, `/platform-admin`, `/quote/` và `ADMIN_HTML_PATHS`, `/sitemap.xml` chỉ liệt kê dự án BĐS & trang Studio đã xuất bản. | Đã chứng minh trong `scripts/test-seo-routes.mjs` và kiểm trực tiếp trên `http://127.0.0.1:8111`. |
| **Chuẩn kiểm tra Email Relay (`http_relay`)** | `sendTransactionalEmail` hỗ trợ adapter HTTPS: `POST BESTSELL_EMAIL_RELAY_URL`, header `Authorization: Bearer <BESTSELL_EMAIL_RELAY_TOKEN>` (tùy chọn), body `{ from, to, subject, text, templateKey, actionUrl }`. Preflight kiểm URL HTTPS công khai (chặn `http://`, `localhost`, credential nhúng) và luôn giữ `deliveryVerified: false` cho tới khi kiểm gửi thật. | Đã chứng minh trong `scripts/test-release-preflight.mjs`. |

---

## 2. Phụ thuộc hạ tầng & nhà cung cấp (chưa xác minh được từ local)

Các hạng mục dưới đây cần quyền truy cập Cloudflare Dashboard / Wrangler Production, nhà cung cấp Email và DNS tên miền thật — **không được tự đánh dấu đạt từ local**:

1. **Email Relay thật (`http_relay`):**
   - Triển khai endpoint HTTPS trung gian (hoặc adapter gọi Resend / Postmark / SendGrid / AWS SES) tương thích payload JSON `{ from, to, subject, text, templateKey, actionUrl }`.
   - Cấu hình bản ghi DNS tên miền gửi (`SPF`, `DKIM`, `DMARC`) và nạp secrets `BESTSELL_EMAIL_RELAY_URL`, `BESTSELL_EMAIL_RELAY_TOKEN`, `BESTSELL_EMAIL_FROM`, `BESTSELL_EMAIL_PROVIDER=http_relay`.
   - Gửi/nhận thử email xác minh & quên mật khẩu trên hộp thư thật để nghiệm thu `deliveryVerified`.
2. **Xác minh tên miền riêng thật (Custom Domain DNS TXT & SSL):**
   - Hiện `worker/index.js` đặt `realDomainVerificationSupported = false` và trả `501` khi tắt mock.
   - Cần tích hợp Cloudflare for SaaS (Custom Hostnames API) hoặc dịch vụ kiểm tra DNS TXT `_bestsell-verify.<domain>` (DoH) + cấp chứng chỉ SSL thật trước khi mở tính năng Custom Domain cho khách.
3. **Secrets & D1 Production:**
   - Áp dụng đủ toàn bộ migrations `drizzle/0000..0014` lên D1 Production.
   - Nạp toàn bộ mật khẩu mạnh (>= 12 ký tự, duy nhất) qua `wrangler secret put`, đặt `ALLOW_STAGING_EMAIL_OUTBOX=0`, `ALLOW_LOCAL_MOCK_DOMAIN_VERIFY=0`, `ALLOW_LOCAL_TRUSTED_HOST_HEADER=0`, `CSP_MODE=enforce`.
   - Kích hoạt TOTP 2FA cho tài khoản `platform_admin` thật trên Production rồi bật `REQUIRE_PLATFORM_ADMIN_MFA=1`.
4. **Nghiệm thu phần cứng iPhone Safari thật (nếu yêu cầu):**
   - Cần thiết bị iPhone vật lý + URL staging HTTPS được ủy quyền để xác nhận bàn phím ảo (`visualViewport`), thanh cố định đáy (`safe-area-inset-bottom`) và thao tác chạm thật trên Safari.

---

## 3. Quyết định sản phẩm cần Chủ dự án chốt một lần trước Go-Live

1. **Phạm vi tên miền riêng đợt 1:** Mở Go-Live đợt 1 chỉ dùng đường dẫn hệ thống (`/<slug>`, `/sites/<store>/<page>`) và tạm hoãn Custom Domain, hay chờ tích hợp xong Cloudflare Custom Hostnames / DNS TXT thật?
2. **Nhà cung cấp Email Relay:** Chọn nhà cung cấp email (Resend / Postmark / SES / relay nội bộ) và tên miền gửi chính thức (`no-reply@...`).
3. **Bật cứng MFA cho Platform Admin:** Xác nhận bật `REQUIRE_PLATFORM_ADMIN_MFA=1` ngay khi lên Production sau khi Admin thật đăng ký TOTP.
4. **Thời điểm bật SEO công khai (`ALLOW_PUBLIC_SEO_INDEX=1`):** Giữ `0` trong giai đoạn thử kín và chỉ bật `1` khi trỏ tên miền chính thức.
5. **Quyền Builder cho `content_editor` & `store_manager`:** Giữ nguyên quy định hiện hành (chỉ `tenant_owner` lưu/xuất bản Builder) hay mở quyền lưu nháp cho `content_editor`/`store_manager` ở phiên bản sau?
6. **Phạm vi các trang Demo trên Production:** Giữ chế độ xem thử minh họa (không thanh toán thật, không gửi CRM thật) hay tách riêng sang subdomain demo?
7. **Nghiệm thu iPhone Safari vật lý:** Có cần kiểm bổ sung trên iPhone thật ở môi trường staging HTTPS trước khi mở khách hay không?

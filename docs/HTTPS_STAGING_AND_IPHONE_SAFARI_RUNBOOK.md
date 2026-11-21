# BestSell V2 — Hướng dẫn Triển khai HTTPS Staging & Kiểm thử Safari trên iPhone thật

> **Phạm vi an toàn:** Tài liệu này chỉ áp dụng cho môi trường **HTTPS Staging cô lập** (ví dụ `bestsell-v2-staging.<account>.workers.dev` hoặc subdomain staging riêng khi Chủ dự án phê duyệt). **Tuyệt đối không** thay đổi DNS/hosting của production `bestsell.vn` và **không** lưu khóa API hay mật khẩu thật vào Git.

---

## 1. Chuẩn bị hạ tầng Cloudflare Workers + D1 (Staging cô lập)

1. **Build & xác thực gói phát hành (12 migrations `0000..0011`):**
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\build.ps1
   node .\scripts\validate-artifact.mjs .
   node .\scripts\test-worker.mjs .
   node .\scripts\test-real-estate-worker.mjs .
   node .\scripts\test-adr271-2c-2d-3a.mjs .
   node .\scripts\test-auth-v2.mjs .
   ```
2. **Áp dụng 12 D1 migrations lên database staging (không đụng DB production):**
   ```powershell
   wrangler d1 migrations apply <STAGING_D1_NAME> --remote
   ```
3. **Nạp biến môi trường bảo mật qua `wrangler secret put` (không ghi vào file):**
   - Mật khẩu quản trị staging (bắt buộc ≥ 12 ký tự):
     - `BESTSELL_PLATFORM_ADMIN_PASSWORD` (tài khoản Super Admin `admin@bestsell.local`)
     - `BESTSELL_OWNER_MOCVI_PASSWORD`, `BESTSELL_OWNER_AURASLEEP_PASSWORD`, `BESTSELL_EDITOR_MOCVI_PASSWORD`
   - Kênh gửi email giao dịch độc lập nhà cung cấp (tùy chọn khi nối SMTP/HTTP relay thật):
     - `BESTSELL_EMAIL_PROVIDER` = `local_outbox` (giai đoạn nội bộ) hoặc `http_relay` (khi nối cổng gửi email HTTPS)
     - `BESTSELL_EMAIL_RELAY_URL` = `https://<cổng-gửi-email-của-bạn>` (chỉ cần khi dùng `http_relay`)
     - `BESTSELL_EMAIL_RELAY_TOKEN` = `<bearer-token>` (chỉ nạp qua secret)
     - `BESTSELL_EMAIL_FROM` = `no-reply@<domain-staging>`
   - **Khóa hộp thư thử nghiệm trước khi mở công khai:**
     - `ALLOW_STAGING_EMAIL_OUTBOX` = `"0"` (tự động trả `403 OUTBOX_DISABLED` tại `/api/auth/staging-outbox` và ẩn `actionUrl` / nội dung nhạy cảm trong bảng log).
4. **Kiểm tra sức khỏe sau khi deploy:**
   - Mở `https://<staging-host>/api/health` → xác nhận `"ok": true`, `"httpsMode": true`, `"secureCookie": true`, `"d1Bound": true`, `"stagingOutboxEnabled": false` (khi mở công khai).

---

## 2. Kịch bản Kiểm thử Safari trên iPhone thật (Bắt buộc trước Go-Live)

Mở `https://<staging-host>/auth` trên **iPhone thật (Safari iOS)**:

| # | Hạng mục kiểm thử | Kết quả kỳ vọng (PASS) |
| :-: | :--- | :--- |
| 1 | **Cookie bảo mật HTTPS** | Đăng nhập thành công trên Safari iOS, tải lại `/account` vẫn giữ phiên (`HttpOnly; SameSite=Lax; Secure`), không bị lỗi đăng xuất bất thường |
| 2 | **Responsive & Zoom iOS** | Toàn bộ 7 tab `/auth`, 6 thẻ `/account` và 5 tab `/platform-admin` cuộn ngang **0px**, nút bấm ≥ 44px, bàn phím iOS không che khuất nút Submit |
| 3 | **Email-First & Tiếng Việt có dấu** | Đăng ký bằng Email mới + Alias tiếng Việt có dấu (ví dụ `Nguyễn Minh Anh`), nhận & bấm liên kết xác minh 1 lần ngay trên Mail iPhone |
| 4 | **TOTP MFA + Apple Passwords / Google Authenticator** | Trên `/account` bấm **Thiết lập TOTP MFA** → sao chép khóa Base32 hoặc mở `otpauth://` trong Apple Passwords / Google Authenticator → nhập mã 6 số khớp chu kỳ 30 giây → đăng xuất & đăng nhập lại ở **Bước 2 MFA** (iOS gợi ý `one-time-code`) |
| 5 | **Thu hồi phiên chéo thiết bị (Desktop ↔ iPhone)** | Đăng nhập cùng tài khoản trên Desktop Chrome và iPhone Safari → đổi mật khẩu hoặc đổi Email 2 bước trên iPhone → tải lại trên Desktop lập tức bị đẩy ra (`401`) |
| 6 | **Phân quyền Platform Admin** | Đăng nhập tài khoản thường (`tenant_owner`) mở `/platform-admin` bị chặn `403`; đăng nhập `admin@bestsell.local` xem được danh sách người dùng thật, cửa hàng, audit logs và tạm khóa / mở khóa tài khoản thử nghiệm |

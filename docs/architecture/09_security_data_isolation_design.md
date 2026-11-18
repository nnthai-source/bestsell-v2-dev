# THIẾT KẾ BẢO MẬT VÀ CÔ LẬP DỮ LIỆU (SECURITY & DATA ISOLATION DESIGN)
**Mã tài liệu:** BS-V2-ARCH-09  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Tổng quan chiến lược an toàn thông tin

Trong kiến trúc SaaS đa người thuê (Multi-tenant SaaS), rủi ro lớn nhất là **Rò rỉ chéo dữ liệu giữa các khách hàng (Cross-Tenant Data Leakage)**. 

BestSell V2 xây dựng khung phòng thủ theo mô hình **Zero-Trust & Defense-in-Depth (Phòng thủ chiều sâu đa lớp)**, áp dụng các tiêu chuẩn an toàn kỹ thuật khắt khe từ tầng mạng biên, tầng ứng dụng đến nhân cơ sở dữ liệu.

```mermaid
flowchart TD
    subgraph EdgeLayer["Lớp 1: Bảo mật mạng biên (Edge Security)"]
        WAF["Cloudflare WAF (Chống SQLi, XSS, CSRF)"]
        DDoS["Chống DDoS Layer 3/4/7 (Anycast CDN)"]
        RateLimit["Rate Limiting thông minh theo IP & Tenant"]
        AutoTLS["TLS 1.3 & HSTS bắt buộc"]
    end

    subgraph AppSecurity["Lớp 2: Bảo mật tầng ứng dụng (Application Security)"]
        JWTAuth["Xác thực JWT (HttpOnly Cookie) & Refresh Token Rotation"]
        TenantGuard["Tenant Context Injection & Validation Guard"]
        InputSanitizer["Xác thực đầu vào (Zod / Class-Validator)"]
        RBAC["Phân quyền vai trò chi tiết (Role-Based Access Control)"]
    end

    subgraph DataIsolation["Lớp 3: Cô lập tầng cơ sở dữ liệu (Database Security)"]
        RLS["PostgreSQL Row-Level Security (RLS) bản địa"]
        EncryptionAtRest["Mã hóa lưu trữ AES-256 (Encryption at Rest)"]
        AuditLog["Nhật ký kiểm toán truy vết (Immutable Audit Logging)"]
    end

    EdgeLayer --> AppSecurity
    AppSecurity --> DataIsolation
```

---

## 2. Thiết kế chi tiết cơ chế cô lập dữ liệu (Tenant Data Isolation via RLS)

BestSell V2 áp dụng tính năng **Row-Level Security (RLS)** của PostgreSQL làm "chốt chặn an toàn cuối cùng". Ngay cả khi xảy ra lỗi lập trình ở tầng ứng dụng hoặc bị tấn công SQL Injection, cơ sở dữ liệu vẫn tuyệt đối không cho phép truy xuất dữ liệu ngoài phạm vi `tenant_id` được chỉ định.

### 2.1. Quy trình kích hoạt RLS trong vòng đời kết nối
Mỗi khi một kết nối (Database Connection) được mượn từ Connection Pool để phục vụ request của một Tenant cụ thể, tầng ứng dụng phải thiết lập biến phiên làm việc cục bộ:

```sql
-- 1. Thiết lập biến phiên làm việc chỉ có giá trị trong Transaction hiện tại
SET LOCAL app.current_tenant_id = 'c8b4b7a1-5d9e-4e89-b1d2-e6f7a8b9c0d1';

-- 2. Thực hiện truy vấn bình thường (Tầng RLS tự động lọc WHERE ngầm)
SELECT * FROM pages WHERE slug = 'trang-chu';
```

### 2.2. Khung chính sách bảo mật mẫu (RLS Policy Blueprints)

```sql
-- Kích hoạt RLS trên bảng nghiệp vụ
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages FORCE ROW LEVEL SECURITY; -- Áp dụng cho cả table owner

-- Chính sách 1: Cô lập thao tác ĐỌC (SELECT)
CREATE POLICY tenant_isolation_select_policy ON pages
    FOR SELECT
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    );

-- Chính sách 2: Cô lập thao tác GHI (INSERT)
CREATE POLICY tenant_isolation_insert_policy ON pages
    FOR INSERT
    WITH CHECK (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    );

-- Chính sách 3: Cô lập thao tác SỬA & XÓA (UPDATE / DELETE)
CREATE POLICY tenant_isolation_modify_policy ON pages
    FOR ALL
    USING (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    )
    WITH CHECK (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    );
```

---

## 3. Kiến trúc xác thực và quản lý phiên (Authentication & Session Architecture)

BestSell V2 áp dụng cơ chế xác thực an toàn không lưu trạng thái (Stateless) kết hợp chống đánh cắp phiên:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng quản trị
    participant Browser as Trình duyệt (Theme A)
    participant AuthAPI as Auth Service API
    participant Redis as Redis Session Store
    participant DB as PostgreSQL

    User->>Browser: 1. Nhập email & mật khẩu
    Browser->>AuthAPI: 2. POST /api/v2/auth/login (Argon2id verify)
    AuthAPI->>DB: 3. Kiểm tra thông tin tài khoản & tổ chức hợp lệ
    AuthAPI->>Redis: 4. Sinh cặp khóa: Access Token (15 phút) & Refresh Token (7 ngày)
    AuthAPI-->>Browser: 5. Trả về Access Token + Set-Cookie Refresh Token (HttpOnly, Secure, SameSite=Lax)
    Note over Browser,AuthAPI: Thực hiện các tác vụ quản trị an toàn
    Browser->>AuthAPI: 6. Request hết hạn Access Token (HTTP 401)
    Browser->>AuthAPI: 7. POST /api/v2/auth/refresh (Tự động gửi Cookie)
    AuthAPI->>Redis: 8. Kiểm tra và xoay vòng Refresh Token (Token Rotation)
    AuthAPI-->>Browser: 9. Cấp Access Token mới mượt mà, không gián đoạn thao tác
```

### Các quy tắc an toàn phiên:
- **Argon2id Password Hashing:** Tiêu chuẩn băm mật khẩu hiện đại nhất thế giới, chống tấn công brute-force bằng GPU/ASIC.
- **Lưu trữ Refresh Token an toàn:** Lưu trong cookie `HttpOnly`, `Secure`, `SameSite=Lax`, ngăn chặn hoàn toàn nguy cơ bị mã độc JavaScript đánh cắp (chống XSS Cookie Theft).
- **Thu hồi phiên tức thì (Session Revocation):** Khi người dùng đổi mật khẩu hoặc đăng xuất từ xa, Redis sẽ xóa phiên ngay lập tức, vô hiệu hóa toàn bộ token đang hoạt động.

---

## 4. Quản lý chứng chỉ SSL/TLS cho Custom Domain

BestSell V2 tự động hóa 100% việc cấp phát và quản lý vòng đời chứng chỉ bảo mật cho hàng nghìn tên miền khách hàng thông qua giải pháp **Cloudflare for SaaS (SSL for SaaS)**:

```mermaid
flowchart LR
    CustomerDomain["Khách hàng trỏ CNAME:<br>shop.thuonghieu.vn -> cname.bestsell.vn"] --> CloudflareEdge["Cloudflare Edge Network"]
    
    CloudflareEdge --> SSLWorker{"Kiểm tra chứng chỉ SSL"}
    SSLWorker -->|"Đã có chứng chỉ"| ServeTraffic["Phục vụ lưu lượng HTTPS (TLS 1.3)"]
    SSLWorker -->|"Chưa có"| IssueCert["Tự động phát hành chứng chỉ miễn phí<br>(Let's Encrypt / Google Trust Services)"]
    IssueCert --> ServeTraffic
```

### Ưu điểm vượt trội:
- Khách hàng không phải mua chứng chỉ SSL riêng hay cài đặt phức tạp.
- Tự động gia hạn trước khi hết hạn 30 ngày, triệt tiêu 100% rủi ro website bị gián đoạn vì hết hạn chứng chỉ bảo mật.
- Hỗ trợ chuẩn mã hóa hiện đại nhất: **TLS 1.3**, mã hóa đường truyền đầu cuối từ trình duyệt khách đến máy chủ ứng dụng.

---

## 5. Chiến lược sao lưu, phục hồi sự cố và quyền riêng tư (Backup & DR Strategy)

### 5.1. Sao lưu dữ liệu tự động (Automated Backup)
- **Sao lưu toàn phần hàng ngày (Daily Full Snapshot):** Tạo ảnh chụp cơ sở dữ liệu tự động lúc 02:00 AM hàng ngày, lưu trữ mã hóa tại trung tâm dữ liệu độc lập (Off-site S3 Storage).
- **Sao lưu giao dịch liên tục (Point-in-Time Recovery - PITR):** Lưu trữ nhật ký Write-Ahead Logs (WAL) liên tục lên đám mây, cho phép phục hồi dữ liệu về chính xác từng giây trong vòng 30 ngày gần nhất nếu có sự cố.
- **Chỉ số mục tiêu (RPO / RTO):**
  - **RPO (Recovery Point Objective):** < 5 phút (tối đa chỉ mất 5 phút dữ liệu trong kịch bản thảm họa nặng nhất).
  - **RTO (Recovery Time Objective):** < 30 phút (hệ thống phục hồi hoạt động bình thường trong vòng nửa giờ).

### 5.2. Quyền riêng tư và xuất dữ liệu (Data Portability & GDPR)
- Cung cấp chức năng **"Xuất toàn bộ dữ liệu tổ chức"** dành cho Tenant Owner: Đóng gói toàn bộ sản phẩm, bài viết, trang và lịch sử đơn hàng thành tệp JSON/CSV nén dạng ZIP trong một thao tác.
- **Cơ chế xóa mềm (Soft Delete):** Mọi thao tác xóa website, trang hay đơn hàng đều chuyển trạng thái `is_deleted = TRUE` và lưu trong thùng rác 30 ngày trước khi xóa vĩnh viễn, ngăn ngừa rủi ro thao tác nhầm của nhân sự.

---

## 6. Kết luận
Khung thiết kế an toàn thông tin trên thiết lập hàng rào bảo vệ vững chắc cho dữ liệu của hàng chục nghìn doanh nghiệp khách hàng trên BestSell V2, đáp ứng đầy đủ các tiêu chuẩn kiểm toán bảo mật SaaS quốc tế.

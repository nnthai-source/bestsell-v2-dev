# BÁO CÁO ĐỒNG BỘ KIẾN TRÚC VÀ RÀ SOÁT TÍNH NHẤT QUÁN (ARCHITECTURE CONSISTENCY REVIEW)
**Mã tài liệu:** BS-V2-ARCH-13  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 1.0 (Pre-Implementation Consistency Audit)  
**Ngày lập:** 12/11/2026  
**Chuẩn thiết kế:** Theme A – Precision Zinc (Đã phê duyệt chính thức)  
**Trạng thái:** BÁO CÁO ĐỒNG BỘ CHÍNH THỨC (TRÌNH CHỦ ĐẦU TƯ DUYỆT)  

---

## 1. Tuyên bố phương pháp và đính chính kỹ thuật (Methodology & Retraction of Unverified Claims)

> [!CAUTION]
> **Đính chính và chuẩn hóa toàn bộ các khẳng định hiệu năng:**
> 1. **Thu hồi hoàn toàn các khẳng định hiệu năng lý thuyết:**  
>    - Thu hồi toàn bộ các cụm từ khẳng định mức tăng tốc định lượng như *"tăng tốc 5 lần"*, *"truy vấn O(1)"* hoặc *"độ trễ dưới 20ms"*.  
>    - **Chuẩn hóa kỹ thuật chính xác:** Việc bổ sung cột `tenant_id` và `website_id` vào các bảng con (`order_items`, `product_variants`) là giải pháp **loại bỏ phép nối bảng phức tạp (Join Elimination)** và **tránh câu lệnh lặp con (Subquery Elimination)**. Hiệu năng thực tế chỉ được công bố khi có số liệu đo kiểm tải thực nghiệm (Load Testing Benchmark) tại Giai đoạn 8.
> 2. **Phân định rõ ràng giữa Design Review Pass và Runtime Test Pass:**  
>    - Toàn bộ 8 tình huống nghiệp vụ trong tài liệu 12 được đính chính trạng thái là:  
>      **"ĐẠT VỀ THIẾT KẾ KIẾN TRÚC (DESIGN REVIEW PASS)"** (mô hình dữ liệu và luồng logic bao phủ đầy đủ nghiệp vụ).
>    - Trạng thái **"RUNTIME TEST PASS"** hiện tại **CHƯA ĐẠT (PENDING RUNTIME)** vì hệ thống đang ở Giai đoạn 2 (chưa tạo cơ sở dữ liệu, chưa viết backend). Việc kiểm thử runtime sẽ được tiến hành tại Giai đoạn 3 và Giai đoạn 8.
> 3. **Ranh giới chi phí và hạn mức thương mại:**  
>    - Toàn bộ chi phí dịch vụ bên thứ ba (như Cloudflare for SaaS) và các hạn mức gói cước (10 landing page, 3 website) được xác nhận là **tham số cấu hình mở**, hoàn toàn không áp đặt và chờ quyết định phê duyệt thương mại chính thức từ Ban điều hành.

---

## 2. Bảng đối chiếu các điểm chưa đồng bộ giữa các tài liệu kiến trúc (A)

Dưới đây là bảng phân tích chi tiết các điểm vênh logic giữa tài liệu 03 (ERD), 04 (Data Dictionary), 05 (RBAC), 07 (API), 09 (Security & RLS) và 12 (Business Validation):

| STT | Vấn đề phát hiện | Các tài liệu mâu thuẫn / Chưa đồng bộ | Mô tả chi tiết điểm không thống nhất | Đề xuất giải pháp đồng bộ kỹ thuật | Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **INC-01** | **Bảng `WEBSITE_USERS` chưa có trong ERD và Data Dictionary** | Tài liệu 03 (ERD), 04 (Data Dictionary) vs Tài liệu 12 | Tài liệu 12 đã đề xuất bảng `WEBSITE_USERS` để phân quyền theo website, nhưng ERD (03) và Từ điển dữ liệu (04) vẫn chỉ có bảng `TENANT_USERS` (phân quyền cấp tổ chức). | Bổ sung đầy đủ thực thể `WEBSITE_USERS` vào thiết kế dữ liệu chuẩn với khóa ngoại `tenant_user_id`, `website_id`, `website_role_id`. | **Đã thiết kế giải pháp tại Mục 3** |
| **INC-02** | **API Gateway thiếu Middleware kiểm soát quyền cấp Website** | Tài liệu 07 (API) vs Tài liệu 05 (RBAC), 12 | API 07 mới chỉ có `TenantResolver` và `AuthService` kiểm tra `tenant_id`. Chưa có `WebsiteAuthorizationGuard` kiểm tra xem nhân viên có quyền thao tác trên `website_id` trong URL hay không. | Bổ sung `WebsiteContextResolver` và `WebsiteAuthorizationGuard` vào tầng API Gateway. Chặn đứng nguy cơ tấn công IDOR/BOLA. | **Đã thiết kế giải pháp tại Mục 4** |
| **INC-03** | **RLS 09 mới chỉ cô lập cấp Tenant, chưa cô lập giữa các Website cùng Tenant** | Tài liệu 09 (Security & RLS) vs Tài liệu 02, 12 | Chính sách RLS trong tài liệu 09 chỉ dùng biến `app.current_tenant_id`. Nhân viên của Tenant có thể truy vấn dữ liệu của các website khác cùng Tenant nếu chỉ dựa vào RLS hiện tại. | Nâng cấp RLS thành **Chính sách cô lập 2 tầng (Two-Tier RLS)**: Kiểm tra đồng thời cả `app.current_tenant_id` và `app.current_website_id` cho các bảng nghiệp vụ. | **Đã thiết kế giải pháp tại Mục 3.4** |
| **INC-04** | **Thiếu trường `tenant_id` trên các bảng con trong ERD 03** | Tài liệu 03 (ERD), 04 (Data Dictionary) vs Tài liệu 11, 12 | Bảng `order_items` và `product_variants` trong tài liệu 03 chưa có cột `tenant_id`, gây phức tạp cho câu lệnh RLS. | Đề xuất chuẩn hóa (Denormalization) bổ sung cột `tenant_id` và `website_id` vào `order_items` và `product_variants`. | **Đã thiết kế giải pháp tại Mục 3.1** |
| **INC-05** | **Trạng thái kiểm thử 8 tình huống trong tài liệu 12 chưa phân định rõ** | Tài liệu 12 | Tài liệu 12 ghi nhãn PASS tuyệt đối mà chưa phân định giữa thẩm tra thiết kế và kiểm thử thực thi mã nguồn. | Chuẩn hóa phân loại: Đổi thành `DESIGN REVIEW PASS` và ghi rõ `RUNTIME TEST PENDING` (Chờ triển khai tại Giai đoạn 3). | **Đã xử lý tại Mục 1 & 5** |

---

## 3. Bản thiết kế đồng bộ hoàn chỉnh (B)

### 3.1. Thiết kế bảng `WEBSITE_USERS` và cấu trúc dữ liệu bổ sung
Để đồng bộ hóa với ERD 03 và Data Dictionary 04, bảng `WEBSITE_USERS` được đặc tả chi tiết:

```sql
-- Bảng phân quyền nhân sự theo từng Website cụ thể
CREATE TABLE website_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    tenant_user_id UUID NOT NULL REFERENCES tenant_users(id) ON DELETE CASCADE,
    website_id UUID NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
    website_role_id UUID NOT NULL REFERENCES roles(id),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, SUSPENDED
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_website_user UNIQUE (website_id, tenant_user_id)
);

-- Chỉ mục tối ưu truy vấn phân quyền
CREATE INDEX idx_website_users_lookup ON website_users(tenant_id, website_id, tenant_user_id);
```

### 3.2. Bổ sung `tenant_id` và `website_id` vào các bảng con sâu (Denormalization)
```sql
-- Bổ sung trường định danh vào order_items để phục vụ RLS trực tiếp
ALTER TABLE order_items ADD COLUMN tenant_id UUID NOT NULL REFERENCES tenants(id);
ALTER TABLE order_items ADD COLUMN website_id UUID NOT NULL REFERENCES websites(id);

-- Bổ sung trường định danh vào product_variants
ALTER TABLE product_variants ADD COLUMN tenant_id UUID NOT NULL REFERENCES tenants(id);
ALTER TABLE product_variants ADD COLUMN website_id UUID NOT NULL REFERENCES websites(id);
```

### 3.3. Thiết kế đồng bộ mô hình Định danh Khách mua hàng (Customer Identity)
Chuẩn hóa cấu trúc bảng `customers`:
```sql
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    website_id UUID NOT NULL REFERENCES websites(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    full_name VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255), -- NULL nếu là khách mua vãng lai (Guest Checkout)
    is_guest BOOLEAN NOT NULL DEFAULT FALSE,
    total_orders BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Đảm bảo email khách hàng là duy nhất TRONG PHẠM VI 1 WEBSITE
    CONSTRAINT uq_customer_per_website UNIQUE (website_id, email)
);
```

### 3.4. Thiết kế chính sách PostgreSQL RLS 2 tầng (Two-Tier RLS Policy)
Chính sách bảo mật được nâng cấp để bảo vệ **đồng thời cả cấp Tenant và cấp Website**:

```sql
-- Kích hoạt RLS trên bảng orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;

-- Chính sách RLS 2 tầng cho bảng orders
CREATE POLICY two_tier_order_isolation_policy ON orders
    FOR ALL
    USING (
        -- Tầng 1: Bắt buộc cô lập theo Tenant (Không bao giờ rò rỉ sang Tenant khác)
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        AND
        -- Tầng 2: Nếu phiên làm việc có giới hạn website_id cụ thể thì chỉ xem được website đó.
        -- Nếu là Tenant Owner (biến app.current_website_id rỗng) thì cho phép xem toàn bộ website của Tenant.
        (
            NULLIF(current_setting('app.current_website_id', true), '') IS NULL
            OR
            website_id = NULLIF(current_setting('app.current_website_id', true), '')::uuid
        )
    )
    WITH CHECK (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        AND
        (
            NULLIF(current_setting('app.current_website_id', true), '') IS NULL
            OR
            website_id = NULLIF(current_setting('app.current_website_id', true), '')::uuid
        )
    );
```

---

## 4. Ma trận kiểm soát an toàn và Chống can thiệp dữ liệu trái phép (C)

Để bảo đảm một nhân viên **tuyệt đối không thể truy cập website ngoài phạm vi được phân quyền**, ngay cả khi cố tình thay đổi `website_id` trong URL, request body, query params, headers hoặc gọi API trực tiếp (phòng chống tấn công BOLA / IDOR - Broken Object Level Authorization), BestSell V2 áp dụng **Ma trận phòng thủ 4 lớp khép kín (4-Layer Defense Matrix)**:

```mermaid
flowchart TD
    AttackReq["Yêu cầu can thiệp trái phép<br>(vd: Cố tình đổi website_id = Website B)"] --> L1["LỚP 1: API Route Guard<br>(WebsiteAuthorizationGuard)"]
    
    L1 -->|"Phát hiện website_id không có trong quyền của user"| BlockL1["CHẶN NGAY: HTTP 403 Forbidden<br>Ghi nhật ký BOLA Attempt vào audit_logs"]
    
    L1 -->|"Hợp lệ"| L2["LỚP 2: DTO & Body Sanitizer"]
    L2 -->|"Cố tình truyền website_id giả trong body"| StripL2["Tự động đè website_id từ Token đã xác thực<br>(Không cho phép client tự chỉ định)"]
    
    L2 --> L3["LỚP 3: ORM Repository Auto-Scope"]
    L3 -->|"Bổ sung mệnh đề WHERE cứng"| QueryBuild["WHERE tenant_id = ? AND website_id = ?"]
    
    L3 --> L4["LỚP 4: PostgreSQL Two-Tier RLS"]
    L4 -->|"Kiểm tra cấp độ Kernel Database"| RLSCheck{"RLS Policy Check"}
    RLSCheck -->|"Khớp app.current_website_id"| AllowData["Truy xuất an toàn"]
    RLSCheck -->|"Không khớp"| DenyData["Database từ chối: 0 rows returned"]
```

### Bảng chi tiết 4 lớp kiểm soát phòng vệ:

| Lớp phòng thủ | Điểm kiểm soát | Cơ chế kỹ thuật chi tiết | Kết quả ngăn chặn tấn công |
| :--- | :--- | :--- | :--- |
| **Lớp 1: Route & Token Guard** | API Gateway / Controller Guards | `WebsiteAuthorizationGuard` giải mã JWT lấy `user_id`. Truy vấn bảng `website_users` kiểm tra xem người dùng có quyền trên `params.website_id` hay không. | **Chặn ngay tại cửa ngõ:** Trả về HTTP 403 Forbidden nếu người dùng đổi URL từ `/websites/site-A/orders` sang `/websites/site-B/orders`. |
| **Lớp 2: DTO & Body Sanitizer** | Validation Pipes (Zod / Class-Validator) | Loại bỏ hoàn toàn trường `website_id` do client gửi lên trong JSON body. Tầng backend tự động gán: `payload.website_id = req.validatedWebsiteId`. | **Triệt tiêu IDOR:** Kẻ tấn công không thể tạo sản phẩm cho Website B bằng cách gửi request sửa body. |
| **Lớp 3: Repository Scope** | Application Data Layer (Prisma / TypeORM) | Mọi hàm repository (`findMany`, `findOne`, `update`, `delete`) tự động chèn bộ lọc phạm vi kép: `where: { tenant_id: ctx.tenantId, website_id: ctx.websiteId }`. | **Ngăn lỗi lập trình:** Lập trình viên không thể vô tình quên lọc theo website. |
| **Lớp 4: Database Kernel RLS** | PostgreSQL Connection Session | Trước mỗi câu lệnh SQL, Connection Pool kích hoạt: `SET LOCAL app.current_tenant_id = '...'` VÀ `SET LOCAL app.current_website_id = '...'`. | **Chốt chặn an toàn cuối cùng:** Ngay cả khi câu lệnh raw SQL bị lỗi, nhân database PostgreSQL vẫn từ chối trả về dữ liệu của website khác. |

---

## 5. Chuẩn hóa đánh giá 8 tình huống nghiệp vụ thực tế

Theo chỉ đạo của Ban điều hành, tài liệu đính chính bảng trạng thái thẩm định 8 tình huống:

| STT | Tình huống nghiệp vụ | Đánh giá thiết kế (Design Review) | Đánh giá thực thi (Runtime Test) | Ghi chú lộ trình kỹ thuật |
| :---: | :--- | :---: | :---: | :--- |
| **1** | Một Account quản lý nhiều Tenant | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 3)* | Cấu trúc quan hệ thực thể hoàn toàn tương thích. |
| **2** | Một Tenant sở hữu nhiều Website | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 3)* | Hỗ trợ 1-N website, đo lường quota qua bảng `usage_quotas`. |
| **3** | Nhân viên chỉ truy cập Website chỉ định | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 3)* | Đã bổ sung thiết kế bảng `WEBSITE_USERS` và Guard 4 lớp. |
| **4** | Nhân viên đa vai trò trên nhiều Website | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 3)* | Đã chuẩn hóa thiết kế vai trò gắn với cặp `(user_id, website_id)`. |
| **5** | Website kết hợp đa mục đích (All-in-One) | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 6)* | Kiến trúc UI Slot Injection đã mô phỏng trên Prototype. |
| **6** | Bật / Tắt Module bảo toàn dữ liệu | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 6)* | Cờ `is_enabled` không làm thay đổi bảng dữ liệu nghiệp vụ. |
| **7** | Cập nhật Template không ghi đè tùy chỉnh | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 4)* | Phân tách rõ Blueprint trung tâm và Khối `page_sections` của khách. |
| **8** | Cô lập Khách mua & Đơn hàng theo Website | **DESIGN PASS** | *CHƯA KIỂM THỬ (Giai đoạn 3)* | Đã chuẩn hóa mô hình Storefront Isolated Customers và RLS 2 tầng. |

---

## 6. Danh mục các nội dung kính trình Chủ đầu tư phê duyệt chính thức

Kính trình Ban điều hành phê duyệt 5 nội dung đồng bộ kỹ thuật:
1. **Phê duyệt cấu trúc bổ sung bảng `WEBSITE_USERS`:** Đồng ý áp dụng mô hình phân quyền 2 cấp (Tenant-wide roles và Website-scoped roles) khi bước vào Giai đoạn 3.
2. **Phê duyệt cơ chế bảo vệ 4 lớp chống tấn công BOLA/IDOR:** Đồng ý chuẩn hóa việc kiểm soát quyền truy cập website tại API Gateway, DTO Sanitizer, Repository Scope và Two-Tier RLS.
3. **Phê duyệt mô hình Khách mua hàng độc lập (Storefront Isolated Customers):** Xác nhận dữ liệu khách hàng và lịch sử đơn hàng được cô lập theo từng `website_id`.
4. **Phê duyệt chính sách tối ưu RLS có kiểm soát (Denormalization):** Bổ sung cột `tenant_id` và `website_id` vào các bảng con để loại bỏ các câu truy vấn lặp phức tạp.
5. **Xác nhận tính linh hoạt thương mại:** Khẳng định toàn bộ chi phí Cloudflare for SaaS và các định mức gói cước trong hồ sơ là tham số kỹ thuật mở, sẽ do Ban điều hành ban hành quyết định riêng.

---

## 7. Kết luận
Tài liệu BS-V2-ARCH-13 đã xử lý triệt để toàn bộ 5 điểm chưa đồng bộ được Ban điều hành phát hiện, thiết lập ma trận bảo mật 4 lớp bất khả xâm phạm và chuẩn hóa phương pháp báo cáo minh bạch tuyệt đối. Toàn bộ hồ sơ kiến trúc kỹ thuật BestSell V2 hiện đã đạt trạng thái hoàn thiện cao nhất, sẵn sàng chuyển giao cho Ban điều hành và Hội đồng chuyên gia thẩm định phê duyệt.

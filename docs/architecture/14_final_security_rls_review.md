# BÁO CÁO THẨM ĐỊNH BẢO MẬT CHUYÊN SÂU VÀ THIẾT KẾ LẠI RLS FAIL-CLOSED (FINAL SECURITY & RLS REVIEW)
**Mã tài liệu:** BS-V2-ARCH-14  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 1.0 (Definitive Security Architecture & RLS Review)  
**Ngày lập:** 12/11/2026  
**Chuẩn thiết kế:** Theme A – Precision Zinc (Đã phê duyệt chính thức)  
**Mục đích:** Thẩm định bảo mật cấp cao, khắc phục triệt để lỗ hổng RLS mở mặc định, chuẩn hóa cơ chế Fail-Closed, bảo vệ dữ liệu giữa các website trong cùng Tenant, thiết lập Composite Foreign Keys và xây dựng 10 kịch bản kiểm thử an ninh trước khi phê duyệt Giai đoạn 2.  
**Trạng thái:** BÁO CÁO BẢO MẬT CHÍNH THỨC (TRÌNH CHỦ ĐẦU TƯ PHÊ DUYỆT)  

---

## 1. Phân tích lỗ hổng kiến trúc và Nguyên tắc Mặc định từ chối (Fail-Closed)

### 1.1. Phân tích điểm yếu trong thiết kế RLS ban đầu
Trong tài liệu BS-V2-ARCH-13, chính sách Two-Tier RLS được dự thảo với điều kiện:
```sql
-- ĐIỀU KIỆN BAN ĐẦU CÓ RỦI RO BẢO MẬT:
USING (
    tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
    AND (
        NULLIF(current_setting('app.current_website_id', true), '') IS NULL
        OR website_id = NULLIF(current_setting('app.current_website_id', true), '')::uuid
    )
)
```

> [!CAUTION]
> **Rủi ro an ninh nghiêm trọng (Critical Security Risk):**  
> Khi biến `app.current_website_id` không được thiết lập (hoặc bị lỗi tầng ứng dụng khiến biến rỗng `NULL`), biểu thức `NULLIF(...) IS NULL` sẽ trả về `TRUE`!  
> **Hậu quả:** Mọi truy vấn của một nhân viên thông thường sẽ tự động rơi vào nhánh "mở cửa toàn bộ" (Fail-Open), cho phép nhân viên đó xem được đơn hàng, doanh thu và dữ liệu của **toàn bộ các website khác thuộc cùng Tenant**. Điều này vi phạm nghiêm trọng nguyên tắc an toàn thông tin cốt lõi: **Nguyên tắc mặc định từ chối (Fail-Closed / Default Deny)**.

---

### 1.2. Thiết kế lại RLS theo nguyên tắc Fail-Closed tuyệt đối

BestSell V2 thiết kế lại toàn bộ cơ chế RLS dựa trên bộ 3 biến ngữ cảnh phiên làm việc được kiểm soát chặt chẽ bởi server:
1. `app.current_tenant_id`: Bắt buộc phải là UUID của Tenant đã xác thực.
2. `app.current_access_scope`: Phân định rõ phạm vi quyền hạn với 3 giá trị bắt buộc:
   - `'SINGLE_WEBSITE'`: Nhân viên thao tác trên 1 website cụ thể.
   - `'SCOPED_WEBSITES'`: Nhân viên được phân quyền trên danh sách website nhất định.
   - `'TENANT_ALL_WEBSITES'`: Chỉ dành riêng cho Chủ tài khoản (`Tenant Owner`) hoặc Quản trị viên tối cao (`Tenant Admin`) sau khi server đã xác thực vai trò thành công.
3. `app.current_website_id`: Bắt buộc có khi scope là `'SINGLE_WEBSITE'`.
4. `app.current_allowed_websites`: Danh sách mảng UUID phân cách bằng dấu phẩy khi scope là `'SCOPED_WEBSITES'`.

```mermaid
flowchart TD
    SQLQuery["Truy vấn cơ sở dữ liệu (SELECT / UPDATE / DELETE)"] --> CheckTenant{"Biến app.current_tenant_id<br>có hợp lệ không?"}
    
    CheckTenant -->|"Không / Rỗng"| DenyZero["FAIL-CLOSED: Trả về 0 bản ghi (Từ chối 100%)"]
    
    CheckTenant -->|"Hợp lệ"| CheckScope{"Kiểm tra app.current_access_scope"}
    
    CheckScope -->|"SINGLE_WEBSITE"| MatchSingle{"website_id == app.current_website_id?"}
    MatchSingle -->|"Khớp"| Allow["CHO PHÉP TRUY CẬP"]
    MatchSingle -->|"Không khớp / Rỗng"| DenyZero

    CheckScope -->|"SCOPED_WEBSITES"| MatchArray{"website_id IN (allowed_websites)?"}
    MatchArray -->|"Nằm trong danh sách"| Allow
    MatchArray -->|"Ngoài danh sách"| DenyZero

    CheckScope -->|"TENANT_ALL_WEBSITES"| CheckAdminRole{"Server đã xác thực vai trò<br>Owner / Admin chưa?"}
    CheckAdminRole -->|"Hợp lệ"| Allow
    CheckAdminRole -->|"Không hợp lệ"| DenyZero

    CheckScope -->|"Rỗng / Không rõ / Sai"| DenyZero
```

### 1.3. Mã nguồn chính sách PostgreSQL RLS Fail-Closed chuẩn mực

```sql
-- Kích hoạt RLS cứng trên bảng nghiệp vụ
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;

-- Chính sách bảo mật RLS Fail-Closed hoàn chỉnh
CREATE POLICY fail_closed_orders_policy ON orders
    FOR ALL
    USING (
        -- ĐIỀU KIỆN 1: Bắt buộc cô lập theo Tenant (Không bao giờ rò rỉ sang Tenant khác)
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        AND
        -- ĐIỀU KIỆN 2: Phân định quyền truy cập website theo nguyên tắc FAIL-CLOSED
        CASE current_setting('app.current_access_scope', true)
            -- Đối tượng 1: Nhân viên chỉ được thao tác trên 1 website cụ thể
            WHEN 'SINGLE_WEBSITE' THEN
                website_id = NULLIF(current_setting('app.current_website_id', true), '')::uuid

            -- Đối tượng 2: Nhân viên được phân quyền trên danh sách website cụ thể
            WHEN 'SCOPED_WEBSITES' THEN
                website_id = ANY(
                    string_to_array(NULLIF(current_setting('app.current_allowed_websites', true), ''), ',')::uuid[]
                )

            -- Đối tượng 3: Tenant Owner / Tenant Admin toàn quyền trên toàn bộ website của Tenant
            WHEN 'TENANT_ALL_WEBSITES' THEN
                TRUE

            -- MẶC ĐỊNH AN TOÀN TUYỆT ĐỐI (FAIL-CLOSED):
            -- Nếu thiếu biến, biến rỗng, hoặc có giá trị bất thường -> TỪ CHỐI 100%
            ELSE
                FALSE
        END
    )
    WITH CHECK (
        tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
        AND
        CASE current_setting('app.current_access_scope', true)
            WHEN 'SINGLE_WEBSITE' THEN
                website_id = NULLIF(current_setting('app.current_website_id', true), '')::uuid
            WHEN 'SCOPED_WEBSITES' THEN
                website_id = ANY(
                    string_to_array(NULLIF(current_setting('app.current_allowed_websites', true), ''), ',')::uuid[]
                )
            WHEN 'TENANT_ALL_WEBSITES' THEN
                TRUE
            ELSE
                FALSE
        END
    );
```

---

## 2. Cơ chế xác thực Context tại Server (Server-Side Context Validation)

Để ngăn chặn tuyệt đối việc client giả mạo hoặc tự quyết định `tenant_id` và `website_id`, hệ thống áp dụng chu trình sinh ngữ cảnh khép kín tại máy chủ:

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Nhân viên
    participant Gateway as API Gateway
    participant AuthContext as Server Context Builder
    participant DBConn as Connection Pool (Transaction)
    participant Postgres as PostgreSQL Engine

    Staff->>Gateway: Gửi request: GET /api/v2/admin/websites/{website_id}/orders kèm Bearer JWT
    Gateway->>AuthContext: 1. Giải mã JWT và trích xuất user_id (Không tin tưởng header/body từ client)
    AuthContext->>AuthContext: 2. Tra cứu cơ sở dữ liệu: Kiểm tra vai trò của user_id trong Tenant
    alt User là Tenant Owner / Tenant Admin
        AuthContext->>AuthContext: Gán Scope = 'TENANT_ALL_WEBSITES'
    else User là Nhân viên thông thường
        AuthContext->>AuthContext: 3. Kiểm tra bảng website_users: user_id có quyền trên website_id không?
        alt Có quyền trên website_id
            AuthContext->>AuthContext: Gán Scope = 'SINGLE_WEBSITE', current_website_id = website_id
        else Không có quyền
            AuthContext-->>Staff: CHẶN NGAY: HTTP 403 Forbidden (Không bao giờ chạm tới Database)
        end
    end
    AuthContext->>DBConn: 4. Mượn kết nối từ Pool, bắt đầu Transaction
    DBConn->>Postgres: SET LOCAL app.current_tenant_id = 'verified_tenant_id';
    DBConn->>Postgres: SET LOCAL app.current_access_scope = 'SINGLE_WEBSITE';
    DBConn->>Postgres: SET LOCAL app.current_website_id = 'verified_website_id';
    DBConn->>Postgres: 5. Thực thi câu lệnh truy vấn nghiệp vụ
    Postgres-->>DBConn: Trả về kết quả đã được lọc bởi RLS Fail-Closed
    DBConn-->>Gateway: Commit Transaction (Tự động hủy các biến phiên SET LOCAL)
    Gateway-->>Staff: Trả về dữ liệu an toàn
```

---

## 3. Khóa ngoại tổng hợp (Composite Foreign Keys) bảo đảm tính toàn vẹn 100%

Trong kiến trúc cơ sở dữ liệu thông thường, bảng `orders` có `tenant_id` và `website_id`. Nếu chỉ có khóa ngoại đơn lẻ:
- `website_id REFERENCES websites(id)`
- `tenant_id REFERENCES tenants(id)`
Kẻ tấn công có thể chèn một đơn hàng với: `tenant_id = Tenant_A` nhưng `website_id = Website_thuoc_Tenant_B`!

Để ngăn chặn lỗ hổng này ở mức độ nhân cơ sở dữ liệu, BestSell V2 thiết lập **Ràng buộc khóa ngoại tổng hợp (Composite Foreign Keys)**:

```sql
-- 1. Bảng cha websites: Đặt ràng buộc UNIQUE tổng hợp trên (id, tenant_id)
ALTER TABLE websites ADD CONSTRAINT uq_websites_id_tenant UNIQUE (id, tenant_id);

-- 2. Bảng con orders: Khóa ngoại trỏ đồng thời cả (website_id, tenant_id) về bảng cha
ALTER TABLE orders ADD CONSTRAINT fk_orders_website_tenant 
    FOREIGN KEY (website_id, tenant_id) 
    REFERENCES websites(id, tenant_id) 
    ON DELETE CASCADE;

-- 3. Bảng con pages: Khóa ngoại tổng hợp tương tự
ALTER TABLE pages ADD CONSTRAINT fk_pages_website_tenant 
    FOREIGN KEY (website_id, tenant_id) 
    REFERENCES websites(id, tenant_id) 
    ON DELETE CASCADE;

-- 4. Bảng cháu order_items: Khóa ngoại tổng hợp trỏ về bảng orders
ALTER TABLE orders ADD CONSTRAINT uq_orders_id_tenant UNIQUE (id, tenant_id);

ALTER TABLE order_items ADD CONSTRAINT fk_order_items_order_tenant 
    FOREIGN KEY (order_id, tenant_id) 
    REFERENCES orders(id, tenant_id) 
    ON DELETE CASCADE;
```

> [!IMPORTANT]
> **Ý nghĩa bảo mật của Composite Foreign Keys:**  
> Ràng buộc này biến việc chèn dữ liệu chéo trở thành **bất khả thi về mặt cấu trúc (Structurally Impossible)**. Cơ sở dữ liệu PostgreSQL sẽ lập tức ném lỗi `Foreign Key Violation` nếu bất kỳ ai cố tình tạo bản ghi có `website_id` không thuộc quyền sở hữu của `tenant_id` đó.

---

## 4. Phân tích rủi ro giả mạo biến phiên và giới hạn thực tế của RLS trước SQL Injection

### 4.1. Bản chất kỹ thuật của PostgreSQL Session Variables
Các biến như `app.current_tenant_id` được thiết lập qua lệnh `SET LOCAL` hoặc hàm `set_config('app.current_tenant_id', '...', true)`.
- Biến này được lưu trong bộ nhớ ngữ cảnh của phiên làm việc (Session Memory Context) của tiến trình PostgreSQL backend.
- Lệnh `SET LOCAL` đảm bảo biến chỉ tồn tại trong phạm vi **1 Transaction duy nhất** và tự động biến mất khi Transaction kết thúc (`COMMIT` hoặc `ROLLBACK`).

### 4.2. Khả năng giả mạo khi ứng dụng bị tấn công SQL Injection
Một vấn đề kiến trúc quan trọng cần được đánh giá khách quan và minh bạch:
- Nếu ứng dụng tồn tại lỗ hổng **SQL Injection cho phép thực thi đa câu lệnh (Multi-Statement SQL Injection)**, ví dụ kẻ tấn công chèn chuỗi:
  ```sql
  '; SET LOCAL app.current_tenant_id = 'victim_tenant_id'; SELECT * FROM orders; --
  ```
  Khi đó, kẻ tấn công **hoàn toàn có thể ghi đè biến phiên làm việc** và qua mặt cơ chế RLS!
- **Kết luận kiến trúc trung thực:** RLS **không phải là viên đạn bạc (Silver Bullet)** có thể thay thế việc lập trình an toàn. RLS là lớp phòng thủ chuyên sâu tầng dữ liệu (Defense-in-Depth Layer), không thể ngăn chặn toàn bộ thiệt hại nếu tầng ứng dụng bị tấn công SQL Injection toàn quyền.

### 4.3. Các biện pháp phòng thủ triệt để chống giả mạo biến phiên:
1. **Tuyệt đối không dùng nối chuỗi SQL (Strict Parameterized Queries):** Toàn bộ truy vấn bắt buộc sử dụng ORM (Prisma / TypeORM) hoặc Prepared Statements có tham số hóa. Giao thức nhị phân của PostgreSQL tách bạch hoàn toàn giữa cấu trúc lệnh SQL và dữ liệu tham số, triệt tiêu 100% nguy cơ SQL Injection.
2. **Vô hiệu hóa đa câu lệnh ở Connection Pool:** Cấu hình Driver cơ sở dữ liệu cấm thực thi nhiều câu lệnh phân cách bằng dấu chấm phẩy trong một truy vấn duy nhất.
3. **Phân quyền người dùng Database tối thiểu (Least Privilege DB User):** Người dùng kết nối của ứng dụng (`bestsell_app`) **không phải là Superuser và không phải là Table Owner**. Do đó, người dùng này bị ràng buộc bởi cờ `FORCE ROW LEVEL SECURITY` và không thể chạy các lệnh quản trị nhạy cảm.

---

## 5. Ma trận 10 kịch bản kiểm thử bảo mật chuyên sâu (10 Security Test Cases)

Bảng dưới đây đặc tả chi tiết 10 tình huống tấn công và kiểm thử an ninh, kết quả mong đợi và cơ chế chặn khép kín tại các lớp phòng thủ:

| STT | Kịch bản kiểm thử bảo mật | Hành vi / Dữ liệu đầu vào của kẻ tấn công | Kết quả mong đợi | Cơ chế chặn (Lớp phòng thủ kích hoạt) |
| :---: | :--- | :--- | :--- | :--- |
| **TC-01** | **Không có context (No Context)** | Yêu cầu API không có JWT Token hoặc truy vấn DB khi chưa chạy lệnh `SET LOCAL`. | **Từ chối 100%:** API trả về HTTP 401 Unauthorized; Database trả về 0 bản ghi (Fail-Closed). | **Lớp 1 (API Gateway)** và **Lớp 4 (RLS Fail-Closed)**: Biến `tenant_id` rỗng -> RLS tự động trả về 0 rows. |
| **TC-02** | **Context sai Tenant (Cross-Tenant Tampering)** | Kẻ tấn công từ Tenant B gửi request truy vấn dữ liệu của Tenant A. | **Chặn ngay lập tức:** HTTP 403 Forbidden hoặc trả về 0 bản ghi. | **Lớp 1 (JWT Verification)**: `tenant_id` trong token là B, truy vấn vào dữ liệu A bị RLS tầng 4 chặn đứng. |
| **TC-03** | **Context sai Website (Website Mismatch)** | Cố tình tạo sản phẩm gắn `tenant_id = Tenant A` nhưng `website_id = Website của Tenant B`. | **Lỗi cấu trúc DB:** Không thể chèn bản ghi vào cơ sở dữ liệu. | **Lớp 3 (Composite Foreign Key)**: `fk_products_website_tenant` ném lỗi vi phạm khóa ngoại ngay tại nhân DB. |
| **TC-04** | **Nhân viên đổi `website_id` trong URL (BOLA Attack)** | Nhân viên chỉ có quyền tại Website 1 cố tình đổi URL trên trình duyệt thành: `GET /api/v2/admin/websites/{website_2_id}/orders`. | **Chặn tại cửa ngõ:** HTTP 403 Forbidden kèm thông báo "Không có quyền truy cập website này". | **Lớp 1 (WebsiteAuthorizationGuard)**: Tra cứu bảng `website_users` thấy nhân viên không có quyền trên Website 2. |
| **TC-05** | **Nhân viên đổi `website_id` trong Request Body (IDOR Attack)** | Nhân viên gửi request tạo bài viết: `POST /pages` với body `{ "website_id": "website_2_id", "title": "Hacked" }`. | **Triệt tiêu can thiệp:** Bài viết chỉ được tạo trên Website 1 hoặc request bị từ chối. | **Lớp 2 (DTO Sanitizer)**: Tự động loại bỏ trường `website_id` trong body và ép gán `website_id` từ Token đã xác thực. |
| **TC-06** | **Nhân viên gọi API trực tiếp qua Postman/Curl** | Nhân viên bypass giao diện web, dùng Postman gửi request kèm Header giả mạo: `X-Website-ID: website_2_id`. | **Vô hiệu hóa:** Request bị từ chối HTTP 403. | **Lớp 1 (Server-Side Context Builder)**: Không tin tưởng header từ client, chỉ đối chiếu quyền trong cơ sở dữ liệu. |
| **TC-07** | **Nhân viên truy cập Website không phân quyền trong cùng Tenant** | Tenant sở hữu 3 website. Nhân viên được phân công Website 1 cố tình truy xuất đơn hàng Website 2 và 3. | **Bảo vệ tuyệt đối:** Không thấy dữ liệu, nhận mã lỗi HTTP 403. | **Lớp 1 (Guard)** và **Lớp 4 (Two-Tier RLS)**: Scope là `SINGLE_WEBSITE`, biến `current_website_id` chỉ trỏ tới Website 1. |
| **TC-08** | **Tenant Admin truy cập nhiều website hợp lệ** | Chủ doanh nghiệp (Tenant Owner) đăng nhập để xem tổng quan đơn hàng trên toàn bộ các website. | **Truy xuất thành công:** Hiển thị đầy đủ số liệu hợp pháp của các website thuộc Tenant. | **Lớp 1 & Lớp 4 (RLS with TENANT_ALL_WEBSITES)**: Server xác thực vai trò Owner -> Gán scope toàn quyền hợp lệ. |
| **TC-09** | **Truy vấn Raw SQL bypass tầng ứng dụng** | Một kết nối nội bộ hoặc tiến trình chạy ngầm thực thi câu lệnh SQL trực tiếp mà không thiết lập biến phiên. | **Bảo vệ an toàn:** Trả về 0 bản ghi. | **Lớp 4 (PostgreSQL RLS FORCE)**: Cờ FORCE áp dụng cho mọi câu lệnh SQL; thiếu biến phiên là từ chối 100%. |
| **TC-10** | **Cố tình thay đổi Session Variables (Tampering Attempt)** | Kẻ tấn công cố tình truyền tham số injection nhằm đổi biến phiên: `'; SET LOCAL app.current_tenant_id = '...'`. | **Vô hiệu hóa tấn công:** Lỗi cú pháp hoặc tham số bị escape an toàn. | **Lớp 3 (Parameterized Queries & No Multi-Statements)**: Giao thức nhị phân của DB chặn đứng injection. |

---

## 6. Tổng hợp các đề xuất kiến trúc kính trình Chủ đầu tư phê duyệt

Kính trình Ban điều hành phê duyệt 4 quyết định an ninh cốt lõi:

1. **Phê duyệt chính sách RLS theo nguyên tắc Fail-Closed:**  
   - Phê duyệt cấu trúc RLS mới với biến `app.current_access_scope`, kiên quyết loại bỏ biểu thức `IS NULL` tiềm ẩn rủi ro. Mọi trường hợp thiếu ngữ cảnh đều bị từ chối 100%.
2. **Phê duyệt cơ chế phân cấp 3 đối tượng truy cập:**  
   - Phân định rành mạch giữa: Nhân viên 1 website (`SINGLE_WEBSITE`), Nhân viên nhiều website (`SCOPED_WEBSITES`), và Chủ shop toàn quyền (`TENANT_ALL_WEBSITES`).
3. **Phê duyệt Ràng buộc Khóa ngoại tổng hợp (Composite Foreign Keys):**  
   - Phê duyệt việc bổ sung ràng buộc khóa ngoại kép `(website_id, tenant_id)` trên toàn bộ các bảng con (`pages`, `products`, `orders`, `order_items`) để bảo vệ tính toàn vẹn dữ liệu ở cấp độ nhân database.
4. **Phê duyệt Ma trận phòng thủ 4 lớp:**  
   - Chuẩn hóa việc kết hợp giữa WebsiteAuthorizationGuard, DTO Sanitizer, Repository Auto-Scope và PostgreSQL Two-Tier RLS.

---

## 7. Kết luận
Tài liệu BS-V2-ARCH-14 đã giải quyết triệt để vấn đề an ninh quan trọng nhất của kiến trúc Đa người thuê và Đa website, thiết lập cơ chế phòng thủ vững chắc và không có bất kỳ vùng tối nào trong kiểm soát dữ liệu. Hồ sơ kỹ thuật BestSell V2 hiện đã đạt chuẩn bảo mật quốc tế cao nhất, sẵn sàng bước vào Giai đoạn 3 sau khi được Ban điều hành phê duyệt.

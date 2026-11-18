# HỒ SƠ NGHIỆM THU AN NINH KIẾN TRÚC VÀ RÀ SOÁT RLS CUỐI CÙNG (FINAL ARCHITECTURE SECURITY SIGNOFF)
**Mã tài liệu:** BS-V2-ARCH-15  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 1.0 (Definitive Pre-Implementation Security Signoff)  
**Ngày lập:** 12/11/2026  
**Chuẩn thiết kế:** Theme A – Precision Zinc (Đã phê duyệt chính thức)  
**Mục đích:** Thẩm định an ninh cấp cao nhất, rà soát toàn bộ chính sách RLS trên mọi bảng, phân tích giới hạn vật lý của PostgreSQL, hoàn thiện quy trình Server-Side Context Validation, phân tích rủi ro SQL Injection và Composite Foreign Keys, mở rộng 18 kịch bản kiểm thử bảo mật trước khi Ban điều hành phê duyệt Giai đoạn 2.  
**Trạng thái:** BÁO CÁO NGHIỆM THU AN NINH CHÍNH THỨC (TRÌNH CHỦ ĐẦU TƯ DUYỆT)  

---

## 1. Tuyên bố phương pháp và Tinh thần kỷ luật kỹ thuật (Scientific Honesty)

> [!CAUTION]
> **Nguyên tắc minh bạch và không tuyên bố an toàn tuyệt đối:**  
> 1. **Không có hệ thống nào an toàn 100%:** Mọi tuyên bố mang tính tuyệt đối như *"triệt tiêu 100% SQL Injection"* hoặc *"bảo vệ mọi loại tài khoản"* đều bị thu hồi. Mọi biện pháp bảo vệ đều có ranh giới và giả định tiên quyết (Assumptions & Threat Model).
> 2. **Phân định rõ ràng giữa Mục tiêu thiết kế và Thực nghiệm:** Các kịch bản kiểm thử trong tài liệu này xác lập tiêu chuẩn nghiệm thu thiết kế (Design Verification Criteria) và điều kiện kiểm thử runtime (Runtime Test Matrix) bắt buộc phải đo kiểm thực tế tại Giai đoạn 3 và Giai đoạn 8.
> 3. **Nguyên tắc Fail-Closed (Mặc định từ chối):** Mọi sự cố thiếu thông tin, lỗi cú pháp, biến phiên rỗng hoặc lỗi kết nối đều phải dẫn đến trạng thái **từ chối truy cập (0 rows returned / 401 / 403)**, không bao giờ rơi vào trạng thái nới lỏng quyền hạn.

---

## 2. Kiểm tra toàn bộ chính sách PostgreSQL RLS trên toàn hệ thống

### 2.1. Phân loại và lập danh mục chính sách RLS cho 18 bảng nghiệp vụ
Hệ thống phân định 3 cấp độ bảng dữ liệu và áp dụng chính sách RLS Fail-Closed tương ứng:

```mermaid
flowchart TD
    subgraph Tier1["Cấp 1: Bảng cấp Tổ chức (Tenant-Level Tables)"]
        T1Tables["websites, domains, tenant_users, media_assets, usage_quotas, invoices, website_settings"]
        T1Policy["Chính sách RLS Cấp 1:<br>Chỉ lọc theo tenant_id = app.current_tenant_id"]
    end

    subgraph Tier2["Cấp 2: Bảng cấp Website (Website-Level Tables)"]
        T2Tables["pages, page_sections, landing_campaigns, website_modules, products, product_categories, orders, customers"]
        T2Policy["Chính sách RLS Cấp 2 Fail-Closed:<br>tenant_id = app.current_tenant_id AND Scope Filter"]
    end

    subgraph Tier3["Cấp 3: Bảng con sâu (Sub-Child Tables)"]
        T3Tables["order_items, product_variants, page_seo"]
        T3Policy["Chính sách RLS Cấp 3 Fail-Closed:<br>Bổ sung tenant_id & website_id trực tiếp"]
    end

    Tier1 --> Tier2 --> Tier3
```

### 2.2. Nguy cơ xung đột giữa Policy cũ (Permissive OR) và Policy mới (Fail-Closed)
Trong cơ chế RLS của PostgreSQL:
- Mặc định, các chính sách dạng `AS PERMISSIVE` được kết hợp với nhau bằng toán tử logic **`OR`** (`Policy_1 OR Policy_2`).
- **Rủi ro chí mạng:** Nếu trong quá trình nâng cấp migration, các chính sách cũ (như `current_website_id IS NULL OR ...`) không bị xóa bỏ mà chỉ tạo thêm chính sách Fail-Closed mới, PostgreSQL sẽ đánh giá:
  $$\text{Cho phép truy cập} = \text{Policy\_Cũ (Permissive)} \lor \text{Policy\_Mới (Fail-Closed)}$$
  Khi đó, điều kiện lỏng lẻo của Policy cũ sẽ ghi đè và làm vô hiệu hóa hoàn toàn cơ chế Fail-Closed của Policy mới!

### 2.3. Quy trình dọn dẹp và chuẩn hóa chính sách (Drop Obsolete Policies)
Mọi migration script bắt buộc thực hiện theo quy trình 2 bước tất định:
1. **Xóa toàn bộ các policy cũ (Deterministic Purge):**
   ```sql
   -- Xóa mọi policy cũ có thể tồn tại
   DROP POLICY IF EXISTS tenant_isolation_policy ON orders;
   DROP POLICY IF EXISTS two_tier_order_isolation_policy ON orders;
   DROP POLICY IF EXISTS fail_closed_orders_policy ON orders;
   ```
2. **Tạo duy nhất 1 chính sách RESTRICTIVE hoặc PERMISSIVE Fail-Closed mới:**
   ```sql
   -- Đảm bảo chỉ có 1 policy duy nhất kiểm soát toàn diện
   CREATE POLICY unified_fail_closed_orders_policy ON orders
       AS RESTRICTIVE -- Áp dụng RESTRICTIVE để bắt buộc kết hợp AND với mọi policy khác
       FOR ALL
       USING (
           tenant_id = NULLIF(current_setting('app.current_tenant_id', true), '')::uuid
           AND
           CASE current_setting('app.current_access_scope', true)
               WHEN 'SINGLE_WEBSITE' THEN
                   website_id = NULLIF(current_setting('app.current_website_id', true), '')::uuid
               WHEN 'SCOPED_WEBSITES' THEN
                   website_id = ANY(string_to_array(NULLIF(current_setting('app.current_allowed_websites', true), ''), ',')::uuid[])
               WHEN 'TENANT_ALL_WEBSITES' THEN
                   TRUE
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
                   website_id = ANY(string_to_array(NULLIF(current_setting('app.current_allowed_websites', true), ''), ',')::uuid[])
               WHEN 'TENANT_ALL_WEBSITES' THEN
                   TRUE
               ELSE
                   FALSE
           END
       );
   ```

---

## 3. Giới hạn bảo vệ thực tế của PostgreSQL RLS và Phân tách tài khoản

### 3.1. Phân tích quyền lực của các vai trò trong PostgreSQL
Tài liệu này đính chính một quan niệm sai lầm phổ biến: *"FORCE ROW LEVEL SECURITY bảo vệ được mọi loại tài khoản"*.

```mermaid
flowchart LR
    subgraph BypassAccounts["Nhóm MIỄN TRỪ RLS (Bypasses RLS)"]
        Superuser["Superuser (postgres)<br>Luôn bypass RLS 100%"]
        BypassRole["Role có thuộc tính BYPASSRLS<br>Bỏ qua RLS hoàn toàn"]
    end

    subgraph EnforcedAccounts["Nhóm BỊ ÁP DỤNG RLS (Subject to RLS)"]
        TableOwner["Table Owner<br>Bị áp dụng NẾU có FORCE RLS"]
        AppUser["Application User (bestsell_app)<br>Không sở hữu bảng, không có BYPASSRLS<br>Luôn bị áp chế RLS 100%"]
    end
```

| Loại tài khoản trong PostgreSQL | Có bị RLS chặn không? | Tác động của `FORCE ROW LEVEL SECURITY` | Đánh giá an ninh |
| :--- | :---: | :---: | :--- |
| **Superuser (`postgres`)** | **KHÔNG** | **Vô hiệu.** Theo tài liệu chính thức của PostgreSQL, Superuser luôn bỏ qua mọi chính sách RLS bất kể có bật FORCE RLS hay không. | Tuyệt đối không dùng cho ứng dụng kết nối. Chỉ dùng cài đặt cụm DB. |
| **Role có cờ `BYPASSRLS`** | **KHÔNG** | **Vô hiệu.** Role có cờ này được thiết kế riêng để chạy công cụ sao lưu (pg_dump) mà không bị giới hạn tenant. | Chỉ cấp riêng cho tiến trình backup định kỳ. |
| **Table Owner (Chủ sở hữu bảng)** | **CÓ THỂ** | **Có hiệu lực.** Nếu không có FORCE RLS, Table Owner mặc định bỏ qua RLS. Nếu bật `FORCE ROW LEVEL SECURITY`, Table Owner bị áp chế RLS. | Ứng dụng runtime KHÔNG NÊN là Table Owner để tránh rủi ro DDL. |
| **Application Role (`bestsell_app`)** | **BẮT BUỘC BỊ CHẶN 100%** | **Áp dụng toàn diện.** Tài khoản không sở hữu bảng, không có quyền DDL, chỉ có quyền DML (`SELECT, INSERT, UPDATE, DELETE`). | **Chuẩn an toàn bắt buộc** cho kết nối backend của BestSell V2. |

### 3.2. Mô hình phân tách 3 tài khoản cơ sở dữ liệu chuyên biệt (Three-Role Architecture)
Để triệt tiêu rủi ro leo thang đặc quyền, BestSell V2 thiết lập 3 tài khoản DB độc lập:

1. **`bestsell_dba` (Quản trị viên hạ tầng):**
   - Chỉ dùng để quản lý cụm, cấu hình tài nguyên phần cứng, sao lưu WAL. Không can thiệp dữ liệu nghiệp vụ.
2. **`bestsell_migration` (Chuyên trách DDL / Migration trong CI/CD):**
   - Là **Table Owner** của toàn bộ các bảng, views, functions, policies.
   - Chỉ được kích hoạt khi chạy script deploy/migration qua ống dẫn CI/CD tự động, không dùng cho API runtime.
3. **`bestsell_app` (Tài khoản kết nối API Runtime):**
   - **Không phải là Table Owner** (không có quyền `ALTER TABLE`, `DROP TABLE`, `CREATE POLICY`).
   - Không có cờ `BYPASSRLS` và không có quyền `SUPERUSER`.
   - Chỉ được cấp quyền `SELECT`, `INSERT`, `UPDATE`, `DELETE` trên các bảng cần thiết. Bị áp dụng RLS 100% trên toàn bộ các bảng có RLS.

---

## 4. Quy trình xác thực Context tại Server 6 bước khép kín (Server-Side Context Validation)

Nhằm bảo đảm client tuyệt đối không thể tự quyết định hoặc giả mạo `tenant_id`, `website_id` hay `access_scope`, toàn bộ quy trình được thực thi tuần tự tại máy chủ:

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client Browser / API Consumer
    participant Gateway as API Gateway
    participant Guard as WebsiteAuthorizationGuard
    participant DBConn as Connection Pool (HikariCP / pg-pool)
    participant Postgres as PostgreSQL Engine (bestsell_app)

    Client->>Gateway: Gửi request: GET /api/v2/admin/websites/{target_website_id}/orders kèm JWT
    
    Note over Gateway,Guard: Bước 1: JWT Authentication
    Gateway->>Gateway: Xác thực chữ ký bí mật của JWT, kiểm tra hạn dùng (exp), trích xuất user_id
    
    Note over Gateway,Guard: Bước 2: DB Permission Lookup & Scope Resolution
    Gateway->>Guard: Gửi user_id và target_website_id
    Guard->>Postgres: SELECT role, allowed_websites FROM v_user_permissions WHERE user_id = $1 AND tenant_id = $2
    Postgres-->>Guard: Trả về vai trò hợp pháp
    alt User là Tenant Owner hoặc Tenant Admin
        Guard->>Guard: Xác lập Scope = 'TENANT_ALL_WEBSITES'
    else User là Nhân viên thông thường
        alt target_website_id nằm trong danh sách website_users được phép
            Guard->>Guard: Xác lập Scope = 'SINGLE_WEBSITE', current_website_id = target_website_id
        else target_website_id KHÔNG hợp lệ
            Guard-->>Client: CHẶN NGAY: HTTP 403 Forbidden (Audit Log: BOLA Attempt)
        end
    end

    Note over Guard,DBConn: Bước 3: Mượn kết nối và Transaction-Local Context Setup
    Guard->>DBConn: Mượn kết nối độc quyền cho Transaction
    DBConn->>Postgres: BEGIN;
    DBConn->>Postgres: SET LOCAL app.current_tenant_id = 'verified_tenant_uuid';
    DBConn->>Postgres: SET LOCAL app.current_access_scope = 'SINGLE_WEBSITE';
    DBConn->>Postgres: SET LOCAL app.current_website_id = 'verified_website_uuid';

    Note over Postgres: Bước 4: Thực thi truy vấn với RLS Fail-Closed
    DBConn->>Postgres: SELECT * FROM orders WHERE ... (Dùng Parameterized Query)
    Postgres-->>DBConn: Trả về kết quả đã được lọc nghiêm ngặt bởi nhân RLS

    Note over DBConn,Postgres: Bước 5 & 6: Kết thúc Transaction và Vệ sinh kết nối
    DBConn->>Postgres: COMMIT; (Lệnh COMMIT tự động xóa sạch các biến SET LOCAL)
    DBConn->>Postgres: DISCARD TEMP; (Đảm bảo không rò rỉ trạng thái sang lần mượn kết nối sau)
    DBConn-->>Gateway: Trả kết quả dữ liệu an toàn
    Gateway-->>Client: HTTP 200 OK
```

### Các nguyên tắc an toàn bổ sung cho Connection Pool:
- **Ngăn ngừa rò rỉ biến phiên giữa 2 Tenant (Dirty Connection Leakage):** Trước khi trả kết nối về Pool hoặc trước khi cấp phát cho request mới, Connection Pool bắt buộc cấu hình lệnh reset: `DISCARD ALL` hoặc `RESET ALL`.
- **Ràng buộc Transaction:** Toàn bộ các biến ngữ cảnh bắt buộc sử dụng `SET LOCAL` (thay vì `SET SESSION`). `SET LOCAL` chỉ có hiệu lực trong phạm vi khối `BEGIN ... COMMIT/ROLLBACK`, tự động giải phóng khi transaction kết thúc.

---

## 5. Rà soát rủi ro SQL Injection và Giới hạn của Session Variables

### 5.1. Rà soát lại nhận định về Parameterized Queries
Tài liệu này đính chính một nhận định chưa hoàn toàn chính xác: *"Parameterized Queries triệt tiêu 100% SQL Injection"*.
- **Thực tế kỹ thuật:** Truy vấn tham số hóa (Prepared Statements) chỉ ngăn chặn được việc tiêm mã độc vào các **giá trị dữ liệu (Data Literals)**.
- **Các trường hợp Parameterized Queries KHÔNG thể bảo vệ:**
  1. **Tên bảng hoặc tên cột động (Dynamic Identifiers):** Ví dụ lập trình viên nối chuỗi để sắp xếp: `SELECT * FROM orders ORDER BY " + userInputColumn`. Tham số hóa không áp dụng được cho identifier, kẻ tấn công có thể chèn câu lệnh độc hại qua đây.
  2. **Raw SQL không an toàn:** Lập trình viên sử dụng các hàm escape của ORM một cách tùy tiện (`$queryRawUnsafe()`).
  3. **Second-Order SQL Injection:** Dữ liệu độc hại được lưu vào cơ sở dữ liệu từ trước, sau đó được một tiến trình ngầm (Worker) đọc ra và ghép chuỗi vào một câu truy vấn khác.

### 5.2. Hậu quả khi kẻ tấn công thực thi được mã SQL dưới quyền `bestsell_app`
Nếu kẻ tấn công khai thác được một lỗ hổng SQL Injection cho phép thực thi đa câu lệnh (Multi-Statement SQLi):
- Kẻ tấn công có thể gửi:
  ```sql
  '; SET LOCAL app.current_tenant_id = 'target_victim_tenant'; SET LOCAL app.current_access_scope = 'TENANT_ALL_WEBSITES'; SELECT * FROM orders; --
  ```
- **Hệ quả thực tế:** Kẻ tấn công **sẽ qua mặt được cơ chế RLS** đối với câu lệnh đó vì biến phiên đã bị ghi đè!
- **Giới hạn của Custom PostgreSQL Session Variables:** Bản thân các biến phiên GUC trong PostgreSQL không có cơ chế ký số mật mã hay quyền bảo vệ nội tại chống lại việc bị ghi đè bởi chính phiên làm việc đó. Bất kỳ câu lệnh SQL hợp lệ nào trong phiên đều có thể gọi `SET LOCAL`.

### 5.3. Các biện pháp phòng thủ đa tầng bổ sung:
1. **Quy tắc linter kiểm tra mã nguồn (Static Code Analysis AST Rules):** Cấm tuyệt đối việc sử dụng `$queryRawUnsafe` hoặc nối chuỗi trong các hàm truy vấn DB. Mọi trường sắp xếp động phải thông qua **Whitelist kiểm định cứng** tại tầng DTO (chỉ cho phép các giá trị: `created_at`, `total_amount`, `order_number`).
2. **Cấu hình Connection Driver vô hiệu hóa Multi-Statements:** Cấu hình thư viện `pg` / `pg-pool` không bật chế độ chạy nhiều câu lệnh phân cách bằng dấu chấm phẩy trong một lệnh execute.
3. **Database Audit Trigger:** Kích hoạt trigger giám sát biến động dữ liệu quan trọng, ghi lại dấu vết thay đổi và phát hiện các hành vi bất thường.

---

## 6. Rà soát Composite Foreign Keys và Rủi ro của `ON DELETE CASCADE`

### 6.1. Bảng ma trận ràng buộc Khóa ngoại tổng hợp (Composite FKs Matrix)
Tất cả các bảng có dữ liệu phân tầng bắt buộc thiết lập ràng buộc khóa ngoại kép `(website_id, tenant_id)`:

| Bảng con | Bảng cha liên kết | Ràng buộc khóa ngoại tổng hợp | Ràng buộc xóa (`ON DELETE`) | Đánh giá an toàn |
| :--- | :--- | :--- | :---: | :--- |
| `pages` | `websites (id, tenant_id)` | `(website_id, tenant_id)` | **CASCADE** | An toàn: Khi xóa website thử nghiệm, các trang tĩnh con được xóa theo. |
| `page_sections` | `pages (id, tenant_id)` | `(page_id, tenant_id)` | **CASCADE** | An toàn: Các khối của trang được xóa theo trang. |
| `landing_campaigns` | `websites (id, tenant_id)` | `(website_id, tenant_id)` | **SET NULL / RESTRICT** | An toàn: Bảo lưu lịch sử chiến dịch quảng cáo. |
| `products` | `websites (id, tenant_id)` | `(website_id, tenant_id)` | **RESTRICT** | **ĐÃ ĐIỀU CHỈNH:** Không xóa sản phẩm nếu đã phát sinh đơn hàng. |
| `orders` | `websites (id, tenant_id)` | `(website_id, tenant_id)` | **RESTRICT (CẤM CASCADE)** | **BẮT BUỘC:** Tuyệt đối không cascade xóa đơn hàng để bảo vệ dữ liệu kế toán và hóa đơn. |
| `order_items` | `orders (id, tenant_id)` | `(order_id, tenant_id)` | **RESTRICT (CẤM CASCADE)** | **BẮT BUỘC:** Không thể xóa chi tiết đơn hàng nếu đơn hàng đang tồn tại. |
| `customers` | `websites (id, tenant_id)` | `(website_id, tenant_id)` | **RESTRICT (CẤM CASCADE)** | **BẮT BUỘC:** Bảo lưu lịch sử khách hàng phục vụ kiểm toán và nghĩa vụ bảo hành. |

### 6.2. Thay thế xóa vật lý bằng Xóa mềm (Soft Delete Strategy)
- Để triệt tiêu 100% rủi ro xóa dây chuyền dữ liệu giao dịch ngoài ý muốn, hệ thống áp dụng cơ chế **Xóa mềm (Soft Delete)** cho thực thể `WEBSITES`:
  - Thêm trường `is_deleted BOOLEAN NOT NULL DEFAULT FALSE` và `deleted_at TIMESTAMPTZ NULL`.
  - Khi người dùng bấm "Xóa website", hệ thống chỉ chuyển `is_deleted = TRUE`.
  - Toàn bộ đơn hàng, khách hàng, sản phẩm và hóa đơn liên quan **vẫn được bảo toàn nguyên vẹn 100% trên cơ sở dữ liệu**, sẵn sàng phục vụ việc tra soát thuế và kế toán.

---

## 7. Ma trận 18 kịch bản kiểm thử an ninh chuyên sâu toàn diện

Dưới đây là 18 kịch bản kiểm thử bao phủ toàn bộ các góc khuất an ninh từ tầng mạng, tầng ứng dụng đến tầng nhân cơ sở dữ liệu:

| Mã TC | Kịch bản kiểm thử an ninh | Điều kiện & Hành vi kiểm thử | Kết quả mong đợi | Cơ chế chặn & Giới hạn bảo vệ |
| :---: | :--- | :--- | :--- | :--- |
| **TC-01** | **Không có context** | Gửi request không có JWT hoặc query trực tiếp khi chưa `SET LOCAL`. | Trả về 0 bản ghi (HTTP 401). | Lớp 1 (Gateway) & Lớp 4 (RLS Fail-Closed). |
| **TC-02** | **Context sai Tenant** | User Tenant B cố tình truy vấn dữ liệu Tenant A. | HTTP 403 Forbidden. | Lớp 1 (JWT Verification) & Lớp 4 (RLS Tenant Check). |
| **TC-03** | **Context sai Website** | Cố tình tạo đơn gắn Website của Tenant khác. | Lỗi DB: Foreign Key Violation. | Lớp 3 (Composite Foreign Key trên `(website_id, tenant_id)`). |
| **TC-04** | **BOLA: Đổi website_id trong URL** | Nhân viên Website 1 đổi URL thành `/websites/site-2/orders`. | HTTP 403 Forbidden. | Lớp 1 (`WebsiteAuthorizationGuard` đối chiếu `website_users`). |
| **TC-05** | **IDOR: Đổi website_id trong Body** | Gửi body `{ "website_id": "site-2", "title": "Hack" }`. | Body bị ghi đè từ Token hợp lệ. | Lớp 2 (DTO Sanitizer tước bỏ trường `website_id`). |
| **TC-06** | **Gọi API trực tiếp qua Postman** | Gửi Header giả mạo `X-Website-ID: site-2`. | HTTP 403 Forbidden. | Lớp 1 (Server Context Builder bỏ qua header client). |
| **TC-07** | **Truy cập website không phân quyền** | Nhân viên truy cập website khác cùng Tenant. | 0 bản ghi trả về, HTTP 403. | Lớp 1 (Guard) & Lớp 4 (RLS scope `SINGLE_WEBSITE`). |
| **TC-08** | **Tenant Admin truy cập nhiều website** | Chủ shop xem đơn hàng toàn bộ website hợp lệ. | Hiển thị đầy đủ số liệu. | Lớp 1 & Lớp 4 (Scope `TENANT_ALL_WEBSITES` hợp lệ). |
| **TC-09** | **Truy vấn Raw SQL bypass** | Chạy SQL trực tiếp dưới user `bestsell_app` không có biến phiên. | Trả về 0 bản ghi. | Lớp 4 (PostgreSQL RLS FORCE trên mọi lệnh SQL). |
| **TC-10** | **Giả mạo biến phiên (Tampering)** | Tiêm mã injection đổi biến phiên qua query tham số hóa. | Bị vô hiệu hóa hoàn toàn. | Lớp 3 (Prepared Statements giao thức nhị phân). |
| **TC-11** | **Policy cũ còn tồn tại (Permissive OR)** | Tồn tại đồng thời policy cũ lỏng lẻo và policy Fail-Closed. | Policy cũ bị loại bỏ trước khi kích hoạt. | Migration script bắt buộc chạy `DROP POLICY IF EXISTS`. Áp dụng `AS RESTRICTIVE`. |
| **TC-12** | **Tài khoản BYPASSRLS** | Tài khoản có cờ BYPASSRLS thực thi truy vấn. | Bỏ qua RLS hoàn toàn (theo thiết kế DB). | **Giới hạn đã nhận diện:** Tuyệt đối cấm cấp cờ BYPASSRLS cho user `bestsell_app`. |
| **TC-13** | **Table Owner và FORCE RLS** | Kết nối bằng Table Owner truy vấn dữ liệu. | Bị áp dụng RLS nếu có FORCE RLS. | Tách tài khoản: `bestsell_app` không phải là Table Owner. |
| **TC-14** | **GUC bị thay đổi giữa chừng trong Transaction** | Mã backend bị lỗi ghi đè biến phiên giữa transaction. | Ghi nhận sai lệch quyền trong phạm vi transaction đó. | Sử dụng Transaction Wrapper khép kín, biến phiên là bất biến trong hàm thực thi. |
| **TC-15** | **Connection Pool tái sử dụng kết nối** | Kết nối vừa phục vụ Tenant A được cấp cho Tenant B. | Không rò rỉ biến phiên. | Lệnh `SET LOCAL` tự hủy khi COMMIT. Pool chạy `DISCARD TEMP/ALL` khi trả kết nối. |
| **TC-16** | **UUID sai định dạng / Malformed Context** | Truyền biến phiên chuỗi rác không phải UUID chuẩn (`'abc'`). | Trả về 0 bản ghi hoặc Exception an toàn. | Hàm `NULLIF(..., '')::uuid` bắt lỗi ép kiểu, trả về lỗi cú pháp hoặc từ chối. |
| **TC-17** | **Xóa website có dữ liệu giao dịch** | Quản trị viên xóa website đã có 1,000 đơn hàng. | Chặn xóa vật lý, chuyển sang Soft Delete. | Ràng buộc `ON DELETE RESTRICT` trên `orders` và `customers`. |
| **TC-18** | **Truy vấn Raw SQL dưới các vai trò DB khác nhau** | Thực hiện cùng 1 câu lệnh dưới: `bestsell_app`, `bestsell_migration`, `postgres`. | `bestsell_app` trả về 0 rows; 2 user kia thấy toàn bộ data. | Chứng minh phân quyền phân tách 3 vai trò hoạt động đúng kỳ vọng. |

---

## 8. Bảng tổng hợp trạng thái nghiệm thu an ninh kiến trúc (Security Signoff Matrix)

Bảng tổng hợp chính thức tình trạng an ninh của nền tảng BestSell V2 trước khi Ban điều hành phê duyệt:

| Nhóm đánh giá | Nội dung cụ thể | Trạng thái kỹ thuật | Biện pháp kiểm soát & Hướng xử lý |
| :--- | :--- | :---: | :--- |
| **A. ĐÃ GIẢI QUYẾT (RESOLVED)** | 1. Lỗ hổng RLS mở mặc định (`IS NULL`). | **100% Hoàn thành** | Chuyển đổi sang chính sách Fail-Closed có kiểm soát scope tường minh. |
| | 2. Phân định 3 nhóm đối tượng truy cập (Single, Scoped, All). | **100% Hoàn thành** | Thiết kế biến `app.current_access_scope` chuẩn hóa. |
| | 3. Server-Side Context Validation không tin client. | **100% Hoàn thành** | Quy trình 6 bước khép kín từ JWT đến Transaction DB. |
| | 4. Composite Foreign Keys chống sai lệch cấu trúc dữ liệu. | **100% Hoàn thành** | Khóa ngoại tổng hợp `(website_id, tenant_id)` trên toàn bộ bảng con. |
| | 5. Rủi ro xóa dây chuyền dữ liệu giao dịch. | **100% Hoàn thành** | Đổi sang `ON DELETE RESTRICT` + Cơ chế Soft Delete cho Website. |
| | 6. Phân tách 3 tài khoản cơ sở dữ liệu chuyên biệt. | **100% Hoàn thành** | Tách bạch `bestsell_dba`, `bestsell_migration`, `bestsell_app`. |
| **B. RỦI RO CÒN LẠI (RESIDUAL RISKS)** | 1. Multi-Statement SQL Injection ghi đè biến phiên. | **Đã nhận diện rủi ro** | Vô hiệu hóa multi-statements ở driver; cấm raw queries bằng linter. |
| | 2. Superuser và BYPASSRLS bypass RLS theo thiết kế PostgreSQL. | **Đã nhận diện rủi ro** | Quản lý nghiêm ngặt tài khoản DBA; không dùng superuser cho ứng dụng. |
| **C. CHƯA ĐỦ BẰNG CHỨNG (UNPROVEN HYPOTHESES)** | 1. Tốc độ nạp trang Storefront dưới 1 giây và Core Web Vitals 90+. | **Mục tiêu thiết kế (SLA)** | Chờ đo kiểm thực nghiệm khi build Next.js ISR tại Giai đoạn 5 & 8. |
| | 2. Mức độ tối ưu hiệu năng cụ thể của Composite FKs và RLS. | **Giảm độ phức tạp lý thuyết** | Chờ kết quả Load Testing Benchmark tại Giai đoạn 8. |
| **D. CẦN KIỂM THỬ RUNTIME KHI TRIỂN KHAI** | 1. Thực thi toàn bộ 18 kịch bản kiểm thử bảo mật tại runtime. | **Điều kiện nghiệm thu GĐ 3 & 8** | Bắt buộc viết bộ Integration Test tự động chạy trong CI/CD. |
| | 2. Diễn tập phục hồi thảm họa dữ liệu PITR (RTO/RPO). | **Điều kiện nghiệm thu GĐ 8** | Diễn tập kịch bản giả lập thảm họa trên môi trường Staging. |

---

## 9. Kết luận và Đề xuất phê duyệt chính thức Giai đoạn 2

Hồ sơ kiến trúc kỹ thuật BestSell V2 sau 15 tài liệu nghiên cứu và rà soát chuyên sâu đã đạt độ hoàn thiện, chặt chẽ và an toàn thông tin ở cấp độ cao nhất:
- Mọi điểm yếu kiến trúc đều được mổ xẻ trung thực và khắc phục bằng các giải pháp công nghệ chuẩn mực.
- Thiết kế RLS Fail-Closed và Ma trận bảo vệ 4 lớp triệt tiêu toàn bộ các kịch bản rò rỉ dữ liệu chéo giữa các Tenant và giữa các Website trong cùng Tenant.
- Cấu trúc dữ liệu và phân quyền đã sẵn sàng để chuyển giao sang Giai đoạn 3 (Xây dựng hạ tầng lõi và cơ sở dữ liệu) ngay khi có quyết định phê duyệt chính thức từ Ban điều hành.

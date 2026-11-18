# BÁO CÁO RÀ SOÁT TỔNG THỂ VÀ BẢNG GHI NHẬN LỖI (AUDIT & DEFECT REGISTER)
## Mã tài liệu: BS-V2-ARCH-25 | Phiên bản: BS-V2-ARCH-15.8.3 – Bước 1: Audit
**Gói đối chiếu:** `BestSell_V2_Security_Signoff_v15_8_2_Package`  
**Ngày thực hiện:** 13/11/2026  
**Trạng thái kiểm thử:** STATIC CHECKED (Chưa sửa mã nguồn theo đúng nguyên tắc Bước 1)  

---

## 1. MỤC TIÊU VÀ NGUYÊN TẮC BƯỚC 1 (AUDIT ONLY)

Theo đúng quy định tại **Mục 12 của Lệnh kỹ thuật BS-V2-ARCH-15.8.3**:
- **Nhiệm vụ Bước 1:** Đọc kỹ, kiểm kê toàn bộ, đối chiếu chéo giữa tài liệu và mã nguồn, phát hiện toàn bộ các lỗi logic, bảo mật, dữ liệu và triển khai.
- **Khóa phạm vi:** **TUYỆT ĐỐI CHƯA SỬA MÃ NGUỒN**, không thay đổi Database Schema, giữ nguyên mô hình 1 Tenant – N Websites, 3 gói cước và quy tắc BR-CUST-001.
- **Sản phẩm bàn giao Bước 1:**
  1. Kiểm kê toàn diện (Inventory).
  2. Ma trận đối chiếu chéo (Cross-reference Matrix).
  3. Bảng ghi nhận lỗi chuẩn hóa 11 trường (Defect Register).
  4. Phân loại lỗi theo mức độ nghiêm trọng (Severity).
  5. Danh sách đề xuất sửa chữa kỹ thuật.
  6. Các vấn đề cần Chủ đầu tư quyết định và phê duyệt trước khi sang Bước 2 & Bước 3.

---

## 2. KIỂM KÊ TOÀN DIỆN (INVENTORY CỦA PACKAGE 15.8.2)

### 2.1. Danh mục Tài liệu Kiến trúc Markdown (27 tệp tin)
| STT | Tên Tệp tin | Mã Tài liệu | Mục đích Kiến trúc & Trọng tâm |
|:---:|:---|:---|:---|
| 00 | `00_master_architecture_index.md` | BS-V2-ARCH-00 | Mục lục tổng thể kiến trúc BestSell V2, danh mục tài liệu và scripts. |
| 01 | `01_architecture_overview.md` | BS-V2-ARCH-01 | Kiến trúc phân tầng, luồng xử lý và công nghệ cốt lõi. |
| 02 | `02_multitenant_architecture.md` | BS-V2-ARCH-02 | Mô hình Đa người thuê 1 Tenant – N Websites, định tuyến domain. |
| 03 | `03_database_erd.md` | BS-V2-ARCH-03 | Sơ đồ ERD thực thể quan hệ chuẩn hóa 18 bảng Core + 14 Catalog. |
| 04 | `04_data_dictionary.md` | BS-V2-ARCH-04 | Từ điển dữ liệu chi tiết từng cột, kiểu dữ liệu và ràng buộc. |
| 05 | `05_role_permission_matrix.md` | BS-V2-ARCH-05 | Ma trận phân quyền RBAC đa cấp (Owner, Admin, Manager, Editor,...). |
| 06 | `06_module_architecture.md` | BS-V2-ARCH-06 | Kiến trúc Module Store, Lean Core và UI Injection Slots. |
| 07 | `07_api_architecture.md` | BS-V2-ARCH-07 | Kiến trúc 4 phân vùng API (Storefront, Tenant, SuperAdmin, Webhook). |
| 08 | `08_subscription_billing_architecture.md` | BS-V2-ARCH-08 | Kiến trúc 3 gói cước (Starter, Pro, Enterprise), Quota và VietQR. |
| 09 | `09_security_data_isolation_design.md` | BS-V2-ARCH-09 | Thiết kế an toàn dữ liệu đa lớp, cách ly RLS và mã hóa JWT. |
| 10 | `10_technical_roadmap.md` | BS-V2-ARCH-10 | Lộ trình kỹ thuật 7 giai đoạn triển khai. |
| 11-22| Các tài liệu review lịch sử (v11 đến v22) | BS-V2-ARCH-11..22 | Biên bản rà soát, thẩm định và đối chiếu các phiên bản 15.0 đến 15.7. |
| 23 | `23_database_constraints_specification_v15_8.md` | BS-V2-ARCH-23 | Đặc tả ma trận 22 ràng buộc toàn vẹn cơ sở dữ liệu (BR, VC, IC). |
| 24 | `24_v15_8_2_corrective_review_report.md` | BS-V2-ARCH-24 | Báo cáo đối chiếu và khắc phục kỹ thuật phiên bản 15.8.2. |

### 2.2. Danh mục Scripts SQL & TypeScript (6 tệp tin)
| STT | Tên Tệp tin | Ngôn ngữ | Vai trò Kỹ thuật | Trạng thái hiện tại |
|:---:|:---|:---:|:---|:---:|
| 01 | `01_verify_table_owner.sql` | PL/pgSQL | Thẩm định Table Owner (SECURITY INVOKER) và quyền SET ROLE. | STATIC CHECKED |
| 02 | `02_safe_uuid_array.sql` | PL/pgSQL | Phân tích và ép kiểu mảng UUID v1-v7 an toàn Fail-Closed. | STATIC CHECKED |
| 03 | `03_all_18_tables_rls_policies.sql` | PL/pgSQL | Chính sách Two-Tier RLS cho 18 bảng Core, chống leo thang RBAC. | STATIC CHECKED |
| 04 | `04_multi_phase_migration_and_quarantine.sql` | PL/pgSQL | Quy trình di trú 5 pha, 4 Composite FKs, Change capture và Rollback. | STATIC CHECKED |
| 05 | `05_connection_pool_isolation_test.ts` | TypeScript | Bộ kiểm thử tự động 10 kịch bản RLS, FKs và BR-CUST-001. | DRAFTED |
| 06 | `06_database_verified_security_context.sql` | PL/pgSQL | Thủ tục SECURITY DEFINER ký context và thẩm định chữ ký phiên. | STATIC CHECKED |

### 2.3. Danh mục Đối tượng Database Nội bộ (Technical Objects)
- **Bảng kỹ thuật:** `_migration_execution_log`, `_migration_orphan_quarantine`, `_migration_data_mutations`, `_db_security_secret`.
- **Thủ tục / Hàm:** `execute_safe_website_id_migration`, `rollback_safe_website_id_migration`, `admin_terminate_abandoned_migration_session`, `verify_caller_is_table_owner`, `verify_caller_can_assume_table_owner`, `set_verified_tenant_context`, `is_security_context_valid`, `fn_track_migration_mutations`, `check_composite_unique_exists`, `check_composite_fk_exists`.
- **Ràng buộc:** `uq_websites_id_tenant`, `uq_orders_id_tenant`, `uq_products_id_tenant`, 4 Composite Foreign Keys.

---

## 3. MA TRẬN ĐỐI CHIẾU CHÉO (CROSS-REFERENCE MATRIX)

| Thành phần A | Thành phần B | Nội dung Đối chiếu | Kết quả Đối chiếu | Ghi chú & Lỗ hổng phát hiện |
|:---|:---|:---|:---:|:---|
| **ERD (03)** | **Data Dictionary (04)** | Danh mục 18 bảng Core + 14 Global Catalog | **KHỚP 100%** | Tên bảng, cấu trúc cột, khóa chính hoàn toàn đồng bộ. |
| **Data Dictionary (04)** | **Constraints Spec (23)** | Ràng buộc toàn vẹn BR, VC, IC và giá trị hợp lệ | **KHỚP 95%** | Miền giá trị ENUM/CHECK khớp. Chưa có cơ chế Write Gate vật lý trong Constraints Spec. |
| **Data Dictionary (04)** | **Script 04 (Migration)** | Cột thời gian của `order_items` và `product_variants` | **KHỚP** | Script 04 bản 15.8.2 đã loại bỏ việc tự thêm cột `updated_at`. |
| **RBAC Matrix (05)** | **Script 06 (Context)** | Mã vai trò (Role Codes) và xử lý vai trò mặc định | **LỆCH NGHIÊM TRỌNG** | Script 06 tự gán `v_user_role := 'store_manager'` khi role bị NULL (Lỗi Fail-Open). |
| **Security Report (24)** | **Script 06 (Context)** | Thuật toán ký mật mã chống giả mạo GUC | **LỆCH NGHIÊM TRỌNG** | Báo cáo 15.8.2 tuyên bố dùng HMAC-SHA256, nhưng mã thực tế dùng `md5()`. |
| **Script 06 (Context)** | **Script 03 (RLS)** | Trường dữ liệu đưa vào chữ ký vs trường RLS đọc | **LỆCH NGHIÊM TRỌNG** | Chữ ký bỏ sót `current_user_role` và `authorized_website_ids`, RLS vẫn đọc dẫn đến leo thang quyền. |
| **Script 04 (Migration)** | **Script 04 (Rollback)** | Cơ chế khóa đồng bộ chống Race Condition | **THIẾU** | `maintenance_mode_active` chỉ là cờ dữ liệu trong log, chưa có khóa ghi chặn race condition trước DROP COLUMN. |
| **Script 04 (Catalog)** | **PostgreSQL 16 Spec** | Kiểm tra Composite FK tồn tại | **THIẾU** | `check_composite_fk_exists()` không kiểm tra cờ `convalidated = true`. |
| **Test Suite (05)** | **Mục tiêu Kiểm thử** | TC-07 (Tự nâng quyền) & TC-08 (GUC Spoofing) | **LỆCH** | TC-07 cập nhật status thành chính status cũ; TC-08 không test sửa role sau khi có context hợp lệ. |
| **Script 01 (Table Owner)**| **PostgreSQL 16 Spec** | Kiểm tra quyền DDL thực thi | **ĐẠT CÚ PHÁP, THIẾU TEST** | Chuyển sang SECURITY INVOKER là đúng, nhưng bộ test chưa chạy `SET ROLE` thực tế. |

---

## 4. BẢNG GHI NHẬN LỖI CHUẨN HÓA (DEFECT REGISTER)

### DEF-15.8.3-01: Báo cáo ghi nhận HMAC-SHA256 nhưng mã nguồn sử dụng hàm băm yếu `md5()`
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/scripts/06_database_verified_security_context.sql`
- **Location:** Dòng 63, 186, 227-230
- **Existing behavior:** Chữ ký context được tính bằng `v_signature := md5(v_payload);`, khóa bí mật sinh bằng `md5(random()::text || clock_timestamp()::text || ...)`.
- **Expected behavior:** Phải sử dụng chuẩn mật mã an toàn HMAC-SHA256 (`hmac(v_payload, v_secret, 'sha256')`) hoặc `digest(..., 'sha256')` với khóa bí mật độ dài tối thiểu 256-bit cryptographically secure.
- **Reproduction:** Xem trực tiếp mã nguồn dòng 186 và 227 của script 06.
- **Root cause:** Lập trình viên sử dụng hàm `md5()` có sẵn của PostgreSQL core để tránh phụ thuộc extension, nhưng tài liệu lại công bố là HMAC-SHA256.
- **Proposed fix:** Sử dụng extension `pgcrypto` để gọi `hmac(payload, secret, 'sha256')`, hoặc sử dụng hàm chuẩn `sha256(payload::bytea)` kết hợp secret key nếu không cài pgcrypto. Đồng bộ tuyệt đối giữa code và tài liệu.
- **Scope impact:** Tầng xác thực chữ ký context an ninh cơ sở dữ liệu.
- **Test evidence:** Kiểm tra static code: dòng 186 `md5(v_payload)`.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-02: Chữ ký Context bỏ sót `current_user_role` và `authorized_website_ids`, tạo lỗ hổng leo thang đặc quyền
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/scripts/06_database_verified_security_context.sql` và `03_all_18_tables_rls_policies.sql`
- **Location:** Script 06: Dòng 183-186; Script 03: RLS policies trên 18 bảng.
- **Existing behavior:** Payload tạo chữ ký chỉ gồm: `tenant_id | user_id | website_id | is_owner | pid | secret`. Bỏ qua `current_user_role` và `authorized_website_ids`.
- **Expected behavior:** Toàn bộ các biến GUC ảnh hưởng đến quyết định phân quyền RLS (`current_user_role`, `authorized_website_ids`) bắt buộc phải được bao gồm trong payload ký và thẩm định.
- **Reproduction:**
  1. Người dùng Content Editor gọi `set_verified_tenant_context()`. Hệ thống tạo `app.context_signature` hợp lệ.
  2. Kẻ tấn công gọi tiếp: `SELECT set_config('app.current_user_role', 'tenant_admin', true);`
  3. Kẻ tấn công gọi tiếp: `SELECT set_config('app.authorized_website_ids', '<all_websites>', true);`
  4. RLS gọi `is_security_context_valid()`: Do chữ ký không thẩm định role và website_ids, hàm vẫn trả về `TRUE`!
  5. RLS đọc role mới là `tenant_admin` và cấp toàn quyền can thiệp dữ liệu!
- **Root cause:** Thiếu sót trong thiết kế payload chữ ký bảo vệ context.
- **Proposed fix:** Chuẩn hóa Canonical Payload đưa đầy đủ: `tenant_id | user_id | role | is_owner | website_id | sorted_authorized_website_ids | pid | secret`. Trong `is_security_context_valid()`, đối soát toàn bộ các biến này.
- **Scope impact:** Toàn bộ cơ chế phân quyền RBAC và Website Scope RLS.
- **Test evidence:** Phân tích logic code dòng 183-185 script 06.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-03: Tự động gán quyền `store_manager` khi thiếu `role_code` (Lỗ hổng Fail-Open)
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/scripts/06_database_verified_security_context.sql`
- **Location:** Dòng 135-137
- **Existing behavior:**
```sql
IF v_user_role IS NULL THEN
    v_user_role := 'store_manager';
END IF;
```
- **Expected behavior:** Khi người dùng không có vai trò hợp lệ trong hệ thống (role_code bị NULL hoặc quan hệ bị lỗi), hệ thống phải **FAIL-CLOSED**: Ném ngoại lệ từ chối truy cập `SECURITY ACCESS DENIED`, tuyệt đối không tự cấp một role có quyền quản trị thương mại!
- **Reproduction:** Tạo bản ghi trong `tenant_users` với `role_id` rỗng hoặc trỏ sang role không có `role_code`. Gọi `set_verified_tenant_context` -> Người dùng nghiễm nhiên nhận quyền `store_manager`.
- **Root cause:** Lập trình viên cố tình xử lý fallback để tránh lỗi NULL nhưng chọn sai nguyên tắc bảo mật.
- **Proposed fix:** Xóa bỏ fallback; thay bằng:
```sql
IF v_user_role IS NULL THEN
    RAISE EXCEPTION 'SECURITY ACCESS DENIED: Người dùng % chưa được phân vai trò hợp lệ trong Tenant %.', p_user_id, p_tenant_id;
END IF;
```
- **Scope impact:** Thẩm quyền truy cập của người dùng trong Tenant.
- **Test evidence:** Đoạn mã dòng 135-137 script 06.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-04: `maintenance_mode_active` chỉ là cờ dữ liệu, thiếu cơ chế Write Gate vật lý chặn Race Condition khi Rollback
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/scripts/04_multi_phase_migration_and_quarantine.sql`
- **Location:** Dòng 26, 223, 415-460
- **Existing behavior:** Biến `maintenance_mode_active` chỉ là cột boolean trong bảng log. Tiến trình rollback kiểm tra biến động dữ liệu, sau đó thực hiện lệnh DDL `DROP COLUMN`. Trong khoảng thời gian giữa kiểm tra và DROP COLUMN, các giao dịch ứng dụng đồng thời vẫn có thể ghi dữ liệu bình thường.
- **Expected behavior:** Phải có cơ chế khóa ghi vật lý (Exclusive Table Lock hoặc Write Gate Trigger) ngăn chặn 100% các câu lệnh INSERT/UPDATE/DELETE từ ứng dụng trong suốt thời gian thực thi rollback.
- **Reproduction:**
  1. Rollback kiểm tra `_migration_data_mutations` -> Trả về 0 dòng biến động.
  2. Ứng dụng client gửi đơn hàng mới ngay trước khi lệnh `ALTER TABLE order_items DROP COLUMN website_id` hoàn thành.
  3. Đơn hàng mới bị mất cột `website_id` hoặc transaction bị xung đột crash.
- **Root cause:** Thiếu cơ chế đồng bộ hóa khóa vật lý tại tầng transaction của PostgreSQL.
- **Proposed fix:** Trong thủ tục rollback, thực thi lệnh khóa độc quyền ngay từ đầu transaction: `LOCK TABLE public.order_items, public.product_variants IN EXCLUSIVE MODE;` để khóa ghi hoàn toàn ứng dụng ngoài cho đến khi rollback kết thúc hoặc abort.
- **Scope impact:** Toàn vẹn dữ liệu đơn hàng và sản phẩm khi rollback.
- **Test evidence:** Phân tích mã nguồn script 04 từ dòng 415 đến 470.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-05: Thủ tục `admin_terminate_abandoned_migration_session()` không kiểm soát quyền thực thi
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/scripts/04_multi_phase_migration_and_quarantine.sql`
- **Location:** Dòng 70-85
- **Existing behavior:** Thủ tục được tạo nhưng không thu hồi quyền khỏi `PUBLIC` và không giới hạn quyền gọi.
- **Expected behavior:** Một thủ tục có khả năng gọi `pg_terminate_backend(pid)` cưỡng chế ngắt session khác bắt buộc chỉ được cấp quyền cho `bestsell_owner` hoặc Superuser/Admin. Tài khoản ứng dụng `bestsell_app` tuyệt đối không được phép thực thi.
- **Reproduction:** Đăng nhập bằng `bestsell_app` và gọi `CALL public.admin_terminate_abandoned_migration_session();`.
- **Root cause:** Thiếu các câu lệnh `REVOKE ALL ON PROCEDURE ... FROM PUBLIC;` và `GRANT EXECUTE ... TO bestsell_owner;`.
- **Proposed fix:** Bổ sung phân quyền tường minh thu hồi khỏi PUBLIC và chỉ cấp cho tài khoản quản trị di trú.
- **Scope impact:** Tính ổn định của các session kết nối cơ sở dữ liệu.
- **Test evidence:** Thiếu lệnh REVOKE/GRANT ở cuối script 04.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-06: Hàm `check_composite_fk_exists()` không kiểm tra cờ `convalidated = true`
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/scripts/04_multi_phase_migration_and_quarantine.sql`
- **Location:** Dòng 175-182
- **Existing behavior:** Hàm chỉ kiểm tra `conrelid`, `confrelid`, `contype = 'f'`, `conkey`, `confkey`. Nếu constraint đang ở trạng thái `NOT VALID` (chưa được thẩm định xong), hàm vẫn trả về `TRUE`.
- **Expected behavior:** Một Foreign Key chỉ được coi là tồn tại hợp lệ và hoàn tất khi `convalidated = TRUE`.
- **Reproduction:** Tạo FK với tùy chọn `NOT VALID`, gọi `check_composite_fk_exists()` -> Trả về `TRUE` mặc dù constraint chưa được xác thực dữ liệu lịch sử.
- **Root cause:** Bỏ sót điều kiện `AND convalidated = true` trong câu truy vấn catalog `pg_constraint`.
- **Proposed fix:** Bổ sung `AND convalidated = true` vào hàm `check_composite_fk_exists()`.
- **Scope impact:** Tính toàn vẹn của ràng buộc khóa ngoại trong migration.
- **Test evidence:** Dòng 175-182 script 04.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-07: TC-07 (Tự nâng quyền) cập nhật giá trị không đổi, không kiểm thử thay đổi vai trò
- **Severity:** **MEDIUM**
- **File:** `v2/docs/architecture/scripts/05_connection_pool_isolation_test.ts`
- **Location:** Dòng 195-201
- **Existing behavior:** Test case thực thi: `UPDATE tenant_users SET status = 'ACTIVE' WHERE user_id = $1...` (trong khi status ban đầu của user đã là `'ACTIVE'`).
- **Expected behavior:** Test case phải thực sự cố tình thay đổi vai trò: ví dụ cố gắng cập nhật `role_id` sang role của Tenant Admin, hoặc cập nhật cột phân quyền nhạy cảm, và chứng minh lệnh UPDATE bị RLS từ chối tác động (0 row affected).
- **Reproduction:** Xem mã nguồn TC-07 dòng 195-201 script 05.
- **Root cause:** Viết test giả định chưa bao quát hành vi tự nâng vai trò (`role_id`).
- **Proposed fix:** Cập nhật fixture tạo role `tenant_admin` và `content_editor`, trong TC-07 thử gán `role_id = admin_role_id` để chứng minh RLS chặn đứng.
- **Scope impact:** Độ tin cậy của bộ kiểm thử chống leo thang quyền RBAC.
- **Test evidence:** Dòng 195-201 script 05.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-08: TC-08 (GUC Spoofing) chưa kiểm tra kịch bản sửa GUC sau khi đã có context hợp lệ
- **Severity:** **MEDIUM**
- **File:** `v2/docs/architecture/scripts/05_connection_pool_isolation_test.ts`
- **Location:** Dòng 207-217
- **Existing behavior:** Test chỉ kiểm tra trường hợp gọi `set_config('app.current_tenant_id', ...)` khi CHƯA có context hợp lệ.
- **Expected behavior:** Phải kiểm thử kịch bản: Người dùng đã thiết lập context hợp lệ (có chữ ký), sau đó cố tình gọi `set_config('app.current_user_role', 'tenant_admin')` hoặc `set_config('app.authorized_website_ids', '...')` -> Chứng minh RLS phát hiện chữ ký không khớp và lập tức trả về 0 dòng.
- **Reproduction:** Xem mã nguồn TC-08 dòng 207-217 script 05.
- **Root cause:** Chưa thiết kế đủ test case cho vector tấn công Parameter Tampering sau xác thực.
- **Proposed fix:** Viết lại TC-08 với 3 bước: 1. Set context hợp lệ; 2. Cố tình sửa GUC; 3. Truy vấn dữ liệu và khẳng định nhận 0 rows.
- **Scope impact:** Độ tin cậy của bộ kiểm thử chống làm giả GUC.
- **Test evidence:** Dòng 207-217 script 05.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-09: Bộ kiểm thử Composite FK mới chỉ kiểm tra 1 trong 4 quan hệ
- **Severity:** **MEDIUM**
- **File:** `v2/docs/architecture/scripts/05_connection_pool_isolation_test.ts`
- **Location:** Dòng 242-263
- **Existing behavior:** Chỉ có `TC-FK-01` kiểm tra `product_variants(website_id, tenant_id) -> websites`. Bỏ sót 3 quan hệ còn lại.
- **Expected behavior:** Phải có đủ kịch bản kiểm thử cho cả 4 quan hệ Composite FKs:
  1. `order_items(website_id, tenant_id) -> websites(id, tenant_id)`
  2. `order_items(order_id, tenant_id) -> orders(id, tenant_id)`
  3. `product_variants(website_id, tenant_id) -> websites(id, tenant_id)`
  4. `product_variants(product_id, tenant_id) -> products(id, tenant_id)`
- **Reproduction:** Xem phần 2 của script 05, chỉ có duy nhất 1 test case `TC-FK-01`.
- **Root cause:** Chưa viết đủ 4 test case cho 4 FKs đã bổ sung trong bản 15.8.1.
- **Proposed fix:** Bổ sung `TC-FK-02`, `TC-FK-03`, `TC-FK-04` kiểm tra đầy đủ dữ liệu vi phạm và bắt đúng mã lỗi `23503`.
- **Scope impact:** Kiểm chứng tính toàn vẹn cơ sở dữ liệu quan hệ cha-con.
- **Test evidence:** Dòng 242-263 script 05.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-10: `REVOKE DELETE` chưa kiểm soát quyền kế thừa qua PUBLIC hoặc Default Privileges
- **Severity:** **MEDIUM**
- **File:** `v2/docs/architecture/scripts/03_all_18_tables_rls_policies.sql`
- **Location:** Dòng 50-52
- **Existing behavior:** Chỉ thực hiện `REVOKE DELETE ON public.orders FROM bestsell_app;`. Chưa thu hồi quyền DELETE từ role `PUBLIC`.
- **Expected behavior:** Trong PostgreSQL, nếu role `PUBLIC` có quyền DELETE (hoặc do schema public mặc định cấp), `bestsell_app` vẫn có thể thừa kế quyền DELETE thông qua membership ngầm định của `PUBLIC`.
- **Reproduction:** Nếu `GRANT DELETE ON orders TO PUBLIC` tồn tại, `REVOKE DELETE FROM bestsell_app` không tước được quyền xóa thực tế.
- **Root cause:** Thiếu lệnh `REVOKE DELETE ON ... FROM PUBLIC;`.
- **Proposed fix:** Bổ sung:
```sql
REVOKE DELETE ON public.orders, public.order_items, public.customers FROM PUBLIC, bestsell_app;
```
- **Scope impact:** Tầng phân quyền RBAC đối tượng cơ sở dữ liệu.
- **Test evidence:** Dòng 50-52 script 03.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-11: Cơ chế dọn dẹp (Cleanup) trong Test Suite chưa bảo đảm an toàn khi test gặp lỗi đột ngột
- **Severity:** **LOW**
- **File:** `v2/docs/architecture/scripts/05_connection_pool_isolation_test.ts`
- **Location:** Dòng 130-155
- **Existing behavior:** `afterAll` cố gắng xóa fixtures nhưng nếu database test bị lỗi kết nối hoặc deadlock thì fixture bị bỏ lại, ảnh hưởng đến lần chạy test tiếp theo. Trong `TC-06`, nếu câu lệnh assert bị fail, lệnh UPDATE khôi phục `status = 'ACTIVE'` không được chạy.
- **Expected behavior:** Việc khôi phục trạng thái phải nằm trong khối `finally` hoặc hook `afterEach` để luôn được thực thi dù test case PASS hay FAIL.
- **Reproduction:** Làm cho assertion trong TC-06 bị fail -> User bị kẹt ở trạng thái `DISABLED`.
- **Root cause:** Đặt lệnh khôi phục trạng thái sau câu lệnh `expect()`.
- **Proposed fix:** Đưa việc khôi phục trạng thái vào khối `finally` của TC-06 và chuẩn hóa hook `afterEach` với lệnh khôi phục cưỡng chế.
- **Scope impact:** Tính độc lập và khả năng chạy lại (Idempotency) của bộ kiểm thử.
- **Test evidence:** Dòng 180-188 script 05.
- **Status:** **NOT FIXED**

---

### DEF-15.8.3-12: Nguy cơ giả mạo danh tính `p_user_id` do thiếu cơ chế xác thực Backend độc lập
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/scripts/06_database_verified_security_context.sql`
- **Location:** Dòng 115–125 (Thủ tục `set_verified_tenant_context`)
- **Existing behavior:** Hàm nhận `p_user_id` từ client/connection và chỉ kiểm tra sự tồn tại trong bảng `users`, không thể tự chứng minh caller thực sự là chủ sở hữu của `p_user_id`. HMAC chỉ bảo vệ tính toàn vẹn của payload sau khi thiết lập.
- **Expected behavior:** Ở tầng Database thuần túy (Giai đoạn 2), không được tuyên bố đã hoàn thành Anti-Impersonation. Phải đánh dấu rõ `USER_IDENTITY_VERIFICATION = NOT VERIFIED` và yêu cầu Backend JWT tích hợp ở Giai đoạn 3.
- **Reproduction:** Kết nối từ role `bestsell_app` gọi `set_verified_tenant_context(p_tenant_id, '<other_user_uuid>')` -> Database vẫn ký HMAC hợp lệ cho user bị mạo danh.
- **Root cause:** Thiếu tầng Backend Authentication Authority cấp và ký cryptographic token (JWT RS256/Ed25519) ở Giai đoạn 2.
- **Proposed fix:** Thiết kế đặc tả tích hợp Backend JWT cho Giai đoạn 3 (Deferred to Phase 3); ghi nhận trạng thái `NOT VERIFIED` cho việc xác thực danh tính caller trong Giai đoạn 2.
- **Scope impact:** `06_database_verified_security_context.sql`, `09_security_data_isolation_design.md`.
- **Test evidence:** Rà soát kiến trúc tầng Session vs Application.
- **Status:** **DEFERRED TO PHASE 3 (APPROVED BY OWNER)**

---

### DEF-15.8.3-13: Thiếu cơ chế Drain Active Transactions và `lock_timeout` khi Rollback gây nguy cơ Treo Hệ thống
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/scripts/04_multi_phase_migration_and_quarantine.sql`
- **Location:** Dòng 410–435 (Thủ tục `rollback_website_id_migration`)
- **Existing behavior:** Thủ tục rollback cố gắng lấy lock mà không thiết lập `lock_timeout` và không kiểm tra/drain các active transactions trên bảng mục tiêu. Nếu có truy vấn dài đang chạy, lệnh khóa sẽ chờ vô hạn và block toàn bộ truy vấn đến sau (kể cả SELECT).
- **Expected behavior:** Phải thiết lập `SET LOCAL lock_timeout = '5s'`, kiểm tra các transaction đang hoạt động trên bảng qua `pg_stat_activity` trước khi thực hiện `LOCK TABLE ... IN EXCLUSIVE MODE`.
- **Reproduction:** Chạy một transaction đọc/ghi dài trên `order_items`. Chạy rollback -> Tiến trình rollback bị kẹt chờ lock, kéo theo hàng đợi tất cả các request đến sau đều bị kẹt.
- **Root cause:** Thiết kế lock chưa tính đến timeout và kiểm soát concurrency của PostgreSQL.
- **Proposed fix:** Thiết lập `SET LOCAL lock_timeout = '5s'`; bổ sung bước kiểm tra active transactions và thiết kế Concurrency Test Plan 2 session để kiểm chứng.
- **Scope impact:** `04_multi_phase_migration_and_quarantine.sql`.
- **Test evidence:** Thiết kế kịch bản kiểm thử Concurrency tại Step 2.
- **Status:** **DESIGN APPROVED IN STEP 2**

---

### DEF-15.8.3-14: Khóa bí mật HMAC lưu tĩnh trong Database, thiếu vòng đời Key Rotation động
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/scripts/06_database_verified_security_context.sql`
- **Location:** Dòng 40–55 (Bảng nội bộ `_db_security_secret`)
- **Existing behavior:** Bảng lưu 1 bản ghi secret duy nhất sinh ngẫu nhiên khi khởi tạo, không có cơ chế đa phiên bản (active/retiring) để xoay vòng secret không làm gián đoạn hệ thống.
- **Expected behavior:** Phải có cơ chế Key Rotation với trạng thái (`ACTIVE`, `RETIRING`, `REVOKED`) và thời hạn chuyển tiếp (Grace Period) để khi xoay khóa, các session đang xử lý dở không bị từ chối đột ngột.
- **Reproduction:** Quản trị viên cập nhật secret trong `_db_security_secret` -> Toàn bộ các session pool đang giữ context cũ bị từ chối ngay lập tức.
- **Root cause:** Thiết kế secret ban đầu ở dạng 1 khóa tĩnh (Single Static Secret).
- **Proposed fix:** Thiết kế mô hình Keyring đa phiên bản trong Step 2, hỗ trợ hàm thẩm định chữ ký kiểm tra qua khóa ACTIVE và khóa RETIRING trong thời gian ân hạn.
- **Scope impact:** `06_database_verified_security_context.sql`.
- **Test evidence:** Rà soát logic rotation tại Step 2.
- **Status:** **DESIGN APPROVED IN STEP 2**

---

### DEF-15.8.3-15: Ràng buộc `customers.website_id NOT NULL` xung đột với BR-CUST-001 khi giao dịch đa Website
- **Severity:** **MEDIUM**
- **File:** `v2/docs/architecture/04_data_dictionary.md` & `03_all_18_tables_rls_policies.sql`
- **Location:** Bảng `customers` (cột `website_id NOT NULL` và constraint `UNIQUE(tenant_id, email)`)
- **Existing behavior:** Cột `customers.website_id` định nghĩa `NOT NULL` và gán cứng vào website đăng ký ban đầu. Khi khách hàng đó mua hàng tại Website B cùng Tenant, đơn hàng tại Website B tham chiếu `customer_id` nhưng bản ghi khách hàng lại mang `website_id` của Website A. RLS theo Website ID sẽ chặn Store Manager của Website B truy cập hồ sơ khách hàng đã mua đơn.
- **Expected behavior:** Khách hàng dùng chung toàn Tenant nhưng do Database Schema bị đóng băng (Schema Frozen), chưa thể chuyển `website_id` thành nullable hoặc thêm bảng trung gian.
- **Reproduction:** Khách hàng đăng ký ở Website A (`website_id = A`). Sang Website B đặt đơn. Store Manager Website B kiểm tra đơn thì thấy `customer_id`, nhưng khi SELECT `customers` thì RLS trả về 0 row vì bản ghi mang `website_id = A`.
- **Root cause:** Mâu thuẫn giữa quy tắc nghiệp vụ khách hàng dùng chung (BR-CUST-001) với cấu trúc schema lịch sử khi chưa mở băng schema.
- **Proposed fix:** Phân định rõ quyền kiểm soát truy cập trong Step 2: Cấp quyền xem hồ sơ khách hàng toàn Tenant cho Tenant Owner / Admin / Store Manager qua RLS; đánh dấu trạng thái `PARTIALLY MEETS` và hoãn chuyển đổi schema sang Giai đoạn 3.
- **Scope impact:** `03_all_18_tables_rls_policies.sql`, `23_database_constraints_specification_v15_8.md`.
- **Test evidence:** Rà soát ma trận RLS và quan hệ ERD.
- **Status:** **PARTIALLY MEETS (SCHEMA FROZEN - DEFERRED TO PHASE 3)**

---

### DEF-REV2-01: Nhánh Thoát sớm (Early-Exit) theo Độ dài trong Hàm So sánh Constant-Time
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 2.3 (Hàm `constant_time_equals`)
- **Existing behavior:** Hàm có câu lệnh `IF length(a) <> length(b) THEN RETURN FALSE; END IF;`, thoát sớm theo độ dài chuỗi đầu vào.
- **Expected behavior:** Chuẩn hóa đầu vào bắt buộc 32 bytes binary (HMAC-SHA256); nếu sai độ dài phải xử lý an toàn không ngắt sớm để bảo đảm vòng lặp 32 vòng bitwise XOR luôn chạy đủ.
- **Proposed fix:** Thiết kế lại hàm `constant_time_equals_32` kiểm tra định dạng 32 bytes và thực hiện đúng 32 phép XOR không ngắt sớm; công bố giới hạn cấp CPU/JIT của PL/pgSQL so với hàm C.
- **Status:** **RESOLVED IN STEP 2 REV 3 DESIGN**

---

### DEF-REV2-02: Thiếu Đặc tả Toàn diện Vòng đời Khóa Envelope Encryption & Rủi ro Backup
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 4 (Quản lý Khóa) & Mục 8 (Risk Register)
- **Existing behavior:** Chưa làm rõ nơi lưu MEK, cơ chế nạp MEK qua session, cấu trúc Nonce/Auth Tag AES-GCM và phân biệt giữa `pg_dump` với Physical Backup / Storage Snapshot.
- **Expected behavior:** Phải phân tích rõ MEK nằm ngoài DB (Vault/KMS), chỉ truyền qua `SET LOCAL` trong transaction ngắn; phân biệt 3 loại backup; bảo vệ bảng keyring bằng Envelope Encryption.
- **Proposed fix:** Hoàn thiện 8 câu hỏi cốt lõi về quản trị khóa; nâng rủi ro RSK-02 lên CAO/CRITICAL; thiết lập 3 lớp phòng vệ.
- **Status:** **RESOLVED IN STEP 2 REV 3 DESIGN**

---

### DEF-REV2-03: Rủi ro Dữ liệu khi Rollback do Lệch Cấp độ Khóa DDL và Sót Bảng `orders`
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 7 (Rollback Design)
- **Existing behavior:** Dùng `ordered_at` để phát hiện đơn hàng mới dễ bị lọt đơn hàng bị lùi ngày; chưa khóa bảng `orders`; nhầm lẫn cho rằng DDL chạy được trong `EXCLUSIVE MODE`.
- **Expected behavior:** Phải khóa `ACCESS EXCLUSIVE` trên cả 3 bảng (`orders`, `order_items`, `product_variants`); trigger ghi nhận `clock_timestamp()` cho mọi thao tác INSERT/UPDATE/DELETE.
- **Proposed fix:** Thiết kế transaction khóa thẳng `ACCESS EXCLUSIVE` trên 3 bảng kèm `SET LOCAL lock_timeout = '5s'`; kiểm tra mutation bằng thời gian thực.
- **Status:** **RESOLVED IN STEP 2 REV 3 DESIGN**

---

### DEF-REV2-04: Kẹt Session-level Advisory Lock trong Connection Pool khi Procedure Gặp Lỗi
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 5.3 (Thủ tục Rollback)
- **Existing behavior:** Chưa bọc `pg_advisory_unlock` trong khối `EXCEPTION WHEN OTHERS`, khiến connection pool tái sử dụng kết nối vẫn giữ nguyên khóa khi có lỗi bất ngờ.
- **Expected behavior:** Bắt buộc giải phóng advisory lock trên 100% exception paths trước khi re-throw lỗi.
- **Proposed fix:** Bọc toàn bộ thân procedure trong `BEGIN ... EXCEPTION WHEN OTHERS THEN PERFORM pg_advisory_unlock(...); RAISE; END;`.
- **Status:** **RESOLVED IN STEP 2 REV 3 DESIGN**

---

### DEF-REV2-05: Mập mờ Ranh giới giữa Caller Authentication và GUC Integrity
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 1.2 & Mục 6 (Threat Model)
- **Existing behavior:** Chưa phân định rạch ròi giữa việc HMAC bảo vệ biến phiên với việc xác thực danh tính caller ban đầu.
- **Expected behavior:** Tách bạch 4 khái niệm: GUC Integrity, Caller Authentication, Authorization, Anti-Impersonation; duy trì `USER_IDENTITY_VERIFICATION = NOT VERIFIED`.
- **Proposed fix:** Lập mục phân định 4 khái niệm; bảo lưu JWT ở Giai đoạn 3 theo quyết định của Chủ đầu tư.
- **Status:** **RESOLVED IN STEP 2 REV 3 DESIGN**

---

### DEF-REV2-06: Rủi ro SECURITY DEFINER Search Path Injection (CVE-2018-1058)
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 6 (Bảo mật Schema Trust)
- **Existing behavior:** Chưa ràng buộc cấu hình cố định `search_path` cho các hàm và thủ tục `SECURITY DEFINER`.
- **Expected behavior:** Bắt buộc khai báo `SET search_path = pg_catalog, public` trên 100% hàm/thủ tục bảo mật để ngăn chặn chèn mã qua search_path.
- **Proposed fix:** Bổ sung cấu hình `search_path` cố định và schema-qualified toàn bộ lời gọi đối tượng.
- **Status:** **RESOLVED IN STEP 2 REV 3 DESIGN**

---

### DEF-REV3-01: Lỗi Runtime Out-of-Bounds do Sử dụng `coalesce` trong So sánh Chữ ký
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 1 (Hàm `constant_time_equals_32`)
- **Existing behavior:** Sử dụng `coalesce(a, c_dummy)` không thay thế `a` khi `a` khác NULL nhưng ngắn hơn 32 bytes, gây lỗi Index Out of Bounds khi duyệt mảng byte.
- **Expected behavior:** Kiểm tra `length(a) <> 32` độc lập, thay thế bằng `c_dummy` đúng 32 bytes; duyệt an toàn 32 vòng bitwise XOR không ngắt sớm.
- **Proposed fix:** Thiết kế lại hàm `constant_time_equals_32` không dùng `coalesce`; phân tích 7 kịch bản biên và ghi nhận trung thực giới hạn cấp CPU/JIT.
- **Status:** **RESOLVED IN STEP 2 REV 4 DESIGN**

---

### DEF-REV3-02: Rủi ro Lộ Master Encryption Key (MEK) qua Biến GUC và SQL Injection
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 2 (Envelope Encryption & MEK Governance)
- **Existing behavior:** Đề xuất `SET LOCAL app.master_encryption_key` vẫn là biến GUC, có nguy cơ bị SQL Injection đọc trộm hoặc ghi vào database logs.
- **Expected behavior:** Xóa bỏ hoàn toàn việc lưu MEK trong GUC; so sánh 4 phương án quản trị khóa; khuyến nghị Backend Auth Authority giữ MEK qua KMS/Vault ngoài DB.
- **Proposed fix:** Thiết kế ma trận 4 phương án qua 8 tiêu chí; đặc tả bảng `_db_security_secret_keyring` và quy trình ứng phó rò rỉ khóa.
- **Status:** **RESOLVED IN STEP 2 REV 4 DESIGN**

---

### DEF-REV3-03: Mất Đồng bộ Giữa Tài liệu Thiết kế và Script 04 về Trigger Theo dõi Orders
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md` & `04_multi_phase_migration_and_quarantine.sql`
- **Location:** Mục 3 (Bảng đối chiếu Trigger)
- **Existing behavior:** Tài liệu tuyên bố theo dõi biến động 3 bảng (`orders`, `order_items`, `product_variants`) nhưng Script 04 thực tế chỉ cài trigger trên 2 bảng con; hàm trigger chọn bừa migration gần nhất.
- **Expected behavior:** Lập bảng đối chiếu chỉ rõ gap Script 04 thiếu trigger trên `orders`; gắn `migration_id` tường minh qua biến phiên; thiết kế trigger bổ sung cho Bước 3.
- **Proposed fix:** Lập bảng đối chiếu 5 cột; chỉ rõ khoảng cách kỹ thuật và thiết kế trigger bổ sung trên `orders`.
- **Status:** **RESOLVED IN STEP 2 REV 4 DESIGN**

---

### DEF-REV3-04: Nguy cơ Lọt Đơn hàng Lùi ngày khi Rollback và Bỏ sót Khóa Bảng Orders
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md` & `04_multi_phase_migration_and_quarantine.sql`
- **Location:** Mục 4 (Toàn vẹn Dữ liệu khi Rollback)
- **Existing behavior:** Dùng `ordered_at` lọc đơn hàng mới có thể bỏ sót đơn bị lùi ngày; chưa chiếm `ACCESS EXCLUSIVE` trên bảng `orders`; chưa giải thích Lock Upgrade.
- **Expected behavior:** Khóa thẳng `ACCESS EXCLUSIVE` trên cả 3 bảng liên quan (`orders`, `order_items`, `product_variants`); kiểm tra biến động bằng `clock_timestamp()` máy chủ; bọc `pg_advisory_unlock` trong khối `EXCEPTION WHEN OTHERS`.
- **Proposed fix:** Thiết kế procedure khóa 3 bảng với `lock_timeout = '5s'`; thừa nhận trung thực SELECT bị gián đoạn ngắn; bảo vệ giải phóng lock 100%.
- **Status:** **RESOLVED IN STEP 2 REV 4 DESIGN**

---

### DEF-REV3-05: Lỗ hổng Tiềm ẩn CVE-2018-1058 và Quyền Tạo Đối tượng trong Schema Public
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 5 (Bảo mật search_path & Schema Trust)
- **Existing behavior:** Mặc định `SET search_path = pg_catalog, public` an toàn mà chưa kiểm tra quyền `CREATE` trên schema `public` của role `PUBLIC` hoặc `bestsell_app`.
- **Expected behavior:** Kiểm tra quyền `CREATE` của từng role; khuyến nghị cài `pgcrypto` trong schema riêng; bắt buộc schema-qualified toàn bộ đối tượng.
- **Proposed fix:** Lập bảng rà soát quyền hạn; bắt buộc `REVOKE CREATE ON SCHEMA public FROM PUBLIC, bestsell_app;`.
- **Status:** **RESOLVED IN STEP 2 REV 4 DESIGN**

---

### DEF-REV5-01: Mâu thuẫn Kiến trúc HMAC Key Lifecycle và Ranh giới Tin cậy (Trust Boundary)
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md`
- **Location:** Mục 1 (DEF-REV5-01 – HMAC Key Lifecycle & Trust Boundary)
- **Existing behavior:** Phiên bản Rev 4 mâu thuẫn giữa việc Backend giữ khóa ký HMAC và Database Keyring nạp MEK qua GUC (`SET LOCAL app.master_encryption_key`). Chưa làm rõ ranh giới tin cậy khi JWT Authentication bị hoãn sang Giai đoạn 3.
- **Expected behavior:** Phân định rạch ròi 2 giai đoạn: Giai đoạn 2 (Database-Internal Security Vault do `bestsell_owner` quản lý, không dùng GUC lưu MEK, trả lời trọn vẹn 10 câu hỏi cốt lõi, công bố minh bạch `USER_IDENTITY_VERIFICATION = NOT VERIFIED`), Giai đoạn 3 (Backend Auth Service tích hợp KMS/Vault cấp Asymmetric JWT RS256/Ed25519).
- **Proposed fix:** Thiết kế kiến trúc 2 giai đoạn nhất quán, so sánh 3 phương án kiến trúc qua 8 tiêu chí, loại bỏ hoàn toàn MEK khỏi GUC, bảo đảm `bestsell_app` và SQL Injection không thể đọc trộm secret hoặc tự ký context.
- **Status:** **RESOLVED IN STEP 2 REV 5 DESIGN**

---

### DEF-REV5-02: Gián đoạn Vòng đời Mutation Tracking sau Migration COMPLETED
- **Severity:** **CRITICAL**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md` & `04_multi_phase_migration_and_quarantine.sql`
- **Location:** Mục 2 (DEF-REV5-02 – Vòng đời Mutation Tracking Sau Migration)
- **Existing behavior:** Phiên bản Rev 4 chỉ đọc `migration_id` từ biến phiên `app.current_migration_id`, khiến toàn bộ giao dịch kinh doanh sau khi migration COMPLETED (Storefront, Admin, POS bình thường không truyền migration_id) bị lọt lưới không ghi nhận biến động.
- **Expected behavior:** Thiết kế vòng đời 3 giai đoạn (A: RUNNING, B: COMPLETED - Cửa sổ Rollback 24h, C: Rollback/Đóng tracking). Trigger tự động đối soát `rollback_window_expires_at` để ghi nhận mọi INSERT/UPDATE/DELETE của giao dịch kinh doanh. Phân tích 10 tình huống thực tế và chỉ rõ gap Script 04 thiếu trigger `orders`.
- **Proposed fix:** Thiết kế hàm trigger tự động tra cứu active rollback window; lập bảng ma trận phân tích 10 kịch bản thực tế; lập bảng đối chiếu 5 cột chỉ rõ khoảng cách kỹ thuật của Script 04 để bổ sung ở Bước 3.
- **Status:** **RESOLVED IN STEP 2 REV 5 DESIGN**

---

### DEF-REV5-03: Kẹt Khóa trong Connection Pool và Tắc nghẽn Concurrency Lock
- **Severity:** **HIGH**
- **File:** `v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md` & `04_multi_phase_migration_and_quarantine.sql`
- **Location:** Mục 3 (DEF-REV5-03 – Transaction-Level Advisory Lock & Concurrency)
- **Existing behavior:** Sử dụng session-level advisory lock (`pg_try_advisory_lock`) dễ rò rỉ vào connection pool nếu procedure lỗi; chưa phân định rõ `ACCESS EXCLUSIVE` làm nghẽn hàng đợi SELECT.
- **Expected behavior:** Chuyển sang Transaction-level Advisory Lock (`pg_advisory_xact_lock`), tự động giải phóng 100% ở cấp kernel khi COMMIT/ROLLBACK. Quy định transaction đơn nhất: `pg_advisory_xact_lock` -> `lock_timeout 5s` -> `ACCESS EXCLUSIVE` trên cả 3 bảng (`orders`, `order_items`, `product_variants`) -> Check biến động -> DDL -> Commit. Xây dựng Concurrency test 2 session phân biệt SQLSTATE `55P03` và `57014`.
- **Proposed fix:** Thay thế hoàn toàn sang `pg_advisory_xact_lock`; thừa nhận trung thực tác động SELECT bị gián đoạn ngắn; đặc tả kịch bản kiểm thử concurrency 2 session chuẩn xác.
- **Status:** **DESIGN COMPLETE** (Step 2 Rev 5)

---

### DEF-REV6-01: Nguy cơ Signing Oracle khi `bestsell_app` Triệu gọi Hàm Ký Context
- **Defect ID:** `DEF-REV6-01`
- **Mô tả:** Quyền `GRANT EXECUTE ON FUNCTION public.set_verified_tenant_context(...) TO bestsell_app` biến Database thành Signing Oracle nếu hàm này chấp nhận tham số tùy tiện mà không đối soát với bảng thành viên thực tế. Kẻ tấn công có thể ép Database ký context giả mạo với vai trò Admin.
- **Mức độ rủi ro (Severity):** **CRITICAL**
- **Nguyên nhân cốt lõi (Root Cause):** Chưa có bước thẩm định quan hệ `(user_id, tenant_id, role)` trong bảng `public.tenant_memberships` trước khi tính toán chữ ký HMAC-SHA256 bên trong hàm `SECURITY DEFINER`.
- **Thiết kế xử lý (Proposed Design):** Bắt buộc câu lệnh truy vấn kiểm tra thành viên `tenant_memberships` ngay đầu hàm `set_verified_tenant_context`; ném ngoại lệ chặn ký giả; lưu MEK ngoài database (`chmod 400`); loại bỏ hoàn toàn MEK khỏi GUC; giữ nguyên khai báo `USER_IDENTITY_VERIFICATION = NOT VERIFIED`.
- **Script liên quan:** `06_database_verified_security_context.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / TEST DESIGNED** (Chưa sửa mã nguồn theo nguyên tắc Bước 2)
- **Điều kiện để đóng defect:** Viết lại script 06 ở Bước 3, chạy kịch bản thử ký giả mạo role và xác minh Database ném lỗi SQLSTATE `42501` trên PostgreSQL 16.

---

### DEF-REV6-02: Bỏ sót Biến động khi Nhiều Migration Mở Cửa sổ Rollback Cùng Lúc
- **Defect ID:** `DEF-REV6-02`
- **Mô tả:** Việc dùng `ORDER BY completed_at DESC LIMIT 1` khiến các biến động dữ liệu chỉ được gán cho Migration mới nhất, bỏ sót các Migration cũ hơn vẫn đang trong cửa sổ Rollback 24h, gây phá vỡ tính toàn vẹn khi rollback migration trước.
- **Mức độ rủi ro (Severity):** **CRITICAL**
- **Nguyên nhân cốt lõi (Root Cause):** Chưa có cơ chế khóa đơn nhất cho Rollback Window (Single Active Rollback Window) và Script 04 thiếu trigger theo dõi trên bảng `public.orders`.
- **Thiết kế xử lý (Proposed Design):** Áp dụng **Mô hình A (Single Active Rollback Window)**: Chỉ 1 migration được mở cửa sổ tại 1 thời điểm; từ chối chạy migration mới nếu migration cũ chưa đóng cửa sổ qua `admin_close_rollback_window()`; mở rộng phạm vi tracking đầy đủ trên `orders`, `order_items`, `product_variants`.
- **Script liên quan:** `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / STATIC REVIEWED** (Chưa sửa mã nguồn theo nguyên tắc Bước 2)
- **Điều kiện để đóng defect:** Bổ sung trigger trên `orders`, cập nhật hàm trigger tra cứu cờ `is_rollback_window_open`, viết thủ tục `admin_close_rollback_window()` ở Bước 3 và kiểm thử kịch bản 2 migration liên tiếp.

---

### DEF-REV6-03: Xung đột Cơ chế Khóa giữa Migration Batching (Đa Transaction) và Rollback (Transaction Đơn nhất)
- **Defect ID:** `DEF-REV6-03`
- **Mô tả:** Sử dụng `pg_advisory_xact_lock()` cho toàn bộ tiến trình migration sẽ làm mất khóa ngay sau batch đầu tiên do có lệnh `COMMIT;` giải phóng khóa trong vòng lặp batch backfill; chưa phân định rạch ròi cấp độ khóa bảng giữa DDL và DML.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Đồng nhất sai lầm giữa quy trình Migration Batching (cần Session-level lock) và quy trình Rollback (cần Transaction-level lock).
- **Thiết kế xử lý (Proposed Design):** Phân định 2 quy trình: Quy trình A (Batching) dùng Session-level lock kết hợp watchdog `holding_pid`; Quy trình B (Rollback) dùng Transaction-level lock (`pg_advisory_xact_lock`) + `SET LOCAL lock_timeout = '5s'` + Khóa `ACCESS EXCLUSIVE` theo thứ tự `orders` -> `order_items` -> `product_variants`. Thiết kế 8 kịch bản Concurrency Test 2 session.
- **Script liên quan:** `04_multi_phase_migration_and_quarantine.sql` & `05_connection_pool_isolation_test.ts`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / TEST DESIGNED** (Chưa sửa mã nguồn theo nguyên tắc Bước 2)
- **Điều kiện để đóng defect:** Cập nhật script 04 và script 05 ở Bước 3, thực thi bộ test 2 session trên PostgreSQL 16 bắt thành công các mã lỗi `55P03`.

---

### DEF-REV6.1-01: Nguy cơ Signing Oracle và Thiếu Cơ chế Xác thực Danh tính Caller Độc lập
- **Defect ID:** `DEF-REV6.1-01`
- **Mô tả:** Kiểm tra membership trong `tenant_users` chỉ chứng minh user có quyền trong Tenant (Khái niệm B), không chứng minh caller chính là user đó (Khái niệm C). Attacker khai thác SQL Injection dưới quyền `bestsell_app` nếu biết UUID của một Tenant Admin hợp lệ vẫn có thể ép Database ký context với đầy đủ quyền quản trị; sai lệch tên bảng (`tenant_memberships` trong tài liệu vs `tenant_users` trong Script 06).
- **Mức độ rủi ro (Severity):** **CRITICAL**
- **Nguyên nhân cốt lõi (Root Cause):** Tầng Database thiếu bằng chứng xác thực chữ ký số từ phía Client/Caller; nhầm lẫn giữa kiểm tra quyền hạn (Authorization) và xác thực danh tính (Authentication).
- **Thiết kế xử lý (Proposed Design):** Đồng bộ tên bảng chuẩn xác `public.tenant_users` và `public.website_users`; phân định rạch ròi 3 khái niệm A, B, C; công bố minh bạch `CALLER_IDENTITY_AUTHENTICATION = NOT IMPLEMENTED` và `USER_IDENTITY_VERIFICATION = NOT VERIFIED`; xác định rõ Database HMAC ở Giai đoạn 2 chỉ là cơ chế bảo vệ tính toàn vẹn biến GUC nội bộ trong phiên, chờ Asymmetric JWT ở Phase 3.
- **Script liên quan:** `06_database_verified_security_context.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / STATIC REVIEWED** (Chưa sửa mã nguồn theo nguyên tắc Bước 2)
- **Điều kiện để đóng defect:** Cập nhật script 06 dùng đúng bảng `tenant_users`, sửa canonical payload theo chuẩn HMAC-SHA256, và tích hợp Gateway JWT Token Verification ở Giai đoạn 3.

---

### DEF-REV6.1-02: Thiếu Cơ chế Kỹ thuật để PostgreSQL Truy cập MEK Ngoài OS và Giải mã HMAC Secret
- **Defect ID:** `DEF-REV6.1-02`
- **Mô tả:** Tài liệu Rev 6 mô tả MEK lưu ngoài OS (`/etc/postgresql/secrets/bestsell_vault.key`) và giải mã AES-256-GCM, nhưng thực tế PL/pgSQL và `pgcrypto` trong PostgreSQL 16 không hỗ trợ AES-GCM native và không thể tự ý đọc file ngoài `$PGDATA` mà không có superuser / C extension.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Giả định sai về năng lực mật mã tích hợp sẵn của PostgreSQL engine và quyền I/O của PL/pgSQL.
- **Thiết kế xử lý (Proposed Design):** Phân tích 4 lựa chọn kỹ thuật và luồng chuẩn 8 bước; công bố minh bạch trạng thái kỹ thuật hiện tại: `MEK_ACCESS_MECHANISM = NOT IMPLEMENTED`, `HMAC_SECRET_DECRYPTION = NOT VERIFIED`; ở Giai đoạn 2 áp dụng mô hình Database Vault nội bộ cô lập bảng `_db_security_secret` bằng quyền sở hữu `bestsell_owner` và `REVOKE ALL` từ `bestsell_app`.
- **Script liên quan:** `06_database_verified_security_context.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / STATIC REVIEWED** (Chưa sửa mã nguồn theo nguyên tắc Bước 2)
- **Điều kiện để đóng defect:** Thẩm định môi trường triển khai thực tế ở Bước 3; quyết định giữa cài extension (`pgsodium`) hoặc tích hợp KMS ngoài ở Giai đoạn 3.

---

### DEF-REV6.1-03: Race Condition khi Khởi động Migration và Rủi ro PID Recycling của Watchdog
- **Defect ID:** `DEF-REV6.1-03`
- **Mô tả:** Kiểm tra `is_rollback_window_open` trước khi chiếm lock vẫn có nguy cơ race condition nếu 2 migration khởi động song song; Watchdog chỉ dựa vào `holding_pid` đơn lẻ có nguy cơ terminate nhầm session mới nếu OS tái sử dụng PID sau khi backend cũ crash.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Thiếu nguyên tắc "Lock First, Validate Second" và thiếu định danh session đa chiều trong cơ chế giám sát.
- **Thiết kế xử lý (Proposed Design):** Bắt buộc chiếm `pg_try_advisory_lock` TRƯỚC, nếu trả về FALSE ném lỗi ngay SQLSTATE `55P03`; thiết kế cấu trúc Session Identity đa chiều: `(holding_pid, holding_backend_start, migration_id)`; Watchdog đối soát `backend_start` trước khi terminate và tự khóa chống multi-instance.
- **Script liên quan:** `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / TEST DESIGNED** (Chưa sửa mã nguồn theo nguyên tắc Bước 2)
- **Điều kiện để đóng defect:** Cập nhật script 04 với thứ tự lock chuẩn và các cột định danh đa chiều trong `_migration_execution_log` ở Bước 3; thực thi kịch bản kiểm thử race condition.

---

### DEF-REV6.2-01: Rủi ro Signing Oracle Hiện hữu do Role `bestsell_app` Có Quyền Gọi Hàm Ký Ngữ cảnh
- **Defect ID:** `DEF-REV6.2-01`
- **Mô tả:** Việc cấp `GRANT EXECUTE ON FUNCTION public.set_verified_tenant_context(...) TO bestsell_app` tạo ra nguy cơ Signing Oracle thực tế: Attacker có SQL Injection dưới quyền `bestsell_app` có thể truyền UUID của một Tenant Admin hợp lệ để Database tự sinh chữ ký hợp lệ; Database không thể xác thực danh tính caller độc lập.
- **Mức độ rủi ro (Severity):** **CRITICAL**
- **Nguyên nhân cốt lõi (Root Cause):** Thiếu cơ chế Client Authentication độc lập ở tầng Database (JWT bị hoãn sang Phase 3); hàm ký bắt buộc phải mở quyền EXECUTE cho pool ứng dụng để thiết lập ngữ cảnh.
- **Thiết kế xử lý (Proposed Design):** Phân định rạch ròi 3 lớp: (A) Membership Validation, (B) Caller Identity Authentication, (C) Context Integrity; công bố minh bạch: `SIGNING_ORACLE = OPEN`, `CALLER_IDENTITY_AUTHENTICATION = NOT IMPLEMENTED`, `HMAC_CONTEXT_INTEGRITY = DESIGNED, NOT VERIFIED`; giải thích HMAC chỉ bảo vệ tính toàn vẹn biến GUC trong phiên, không xác thực người dùng.
- **Script liên quan:** `06_database_verified_security_context.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / STATIC REVIEWED / SIGNING_ORACLE = OPEN**
- **Điều kiện để đóng defect:** Triển khai Backend Authentication Gateway với chữ ký Asymmetric JWT (RS256) ở Giai đoạn 3 để database thẩm định chữ ký của Client thay vì nhận `p_user_id` thô.

---

### DEF-REV6.2-02: Sai lệch Giữa Thiết kế Mục tiêu và Hiện trạng Plaintext Secret Trong Script 06
- **Defect ID:** `DEF-REV6.2-02`
- **Mô tả:** Tài liệu thiết kế mô tả Database Vault và AES-256-GCM như thể đã hoạt động, trong khi Script 06 hiện tại đang lưu `secret_key TEXT NOT NULL` dạng plaintext sinh bằng MD5; cơ chế DAC của bảng secret không bảo vệ được trước backup dump logic `pg_dump`.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Chưa phân định rõ giữa thiết kế mục tiêu dài hạn (Phase 3) và hiện trạng tĩnh của Script 06 gốc (Phase 2).
- **Thiết kế xử lý (Proposed Design):** Phân định rạch ròi: Trạng thái Script 06 (`STATICALLY OBSERVED`) vs Thiết kế mục tiêu (`DESIGNED`); phân tích chi tiết cơ chế DAC của PostgreSQL; công bố minh bạch: `MEK_ACCESS_MECHANISM = NOT IMPLEMENTED`, `HMAC_SECRET_DECRYPTION = NOT VERIFIED`, `DATABASE_VAULT_OPERATIONAL_STATUS = NOT VERIFIED`.
- **Script liên quan:** `06_database_verified_security_context.sql`
- **Trạng thái thẩm định:** **STATICALLY OBSERVED / NOT IMPLEMENTED / NOT VERIFIED**
- **Điều kiện để đóng defect:** Viết lại script 06 ở Bước 3 chuyển sang HMAC-SHA256 chuẩn; tích hợp cơ chế bảo vệ khóa ngoài DB ở Giai đoạn 3.

---

### DEF-REV6.2-03: Xung đột Băm Khóa 32-bit `hashtext()`, Thiếu Transaction Boundary Watchdog và Giả định Sai Cột `session_id`
- **Defect ID:** `DEF-REV6.2-03`
- **Mô tả:** Dùng `hashtext()` tạo ra khóa 32-bit có nguy cơ xung đột hash (Hash Collision); giả định sai cột `session_id` trong `pg_stat_activity` (PG16 không có cột này); gọi `pg_try_advisory_xact_lock()` ngoài transaction block khiến autocommit giải phóng lock ngay lập tức làm mất bảo vệ Watchdog.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Giả định sai về kiểu dữ liệu trả về của `hashtext()` và các cột có sẵn trong catalog `pg_stat_activity` của PostgreSQL 16.
- **Thiết kế xử lý (Proposed Design):** Chuẩn hóa định danh khóa cố định 64-bit: Migration Lock Key = `8583000000000001::bigint`, Watchdog Lock Key = `8583000000000002::bigint`; Session Identity chuẩn PG16: `(holding_pid, holding_backend_start, migration_execution_id)` đối soát `pg_locks`; bọc Watchdog trong transaction block `BEGIN ... COMMIT`; đặc tả 7 tình huống lỗi của session-level lock và điều kiện terminate nghiêm ngặt.
- **Script liên quan:** `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / TEST DESIGNED**
- **Điều kiện để đóng defect:** Cập nhật script 04 dùng khóa bigint cố định, bổ sung các cột định danh thực tế vào bảng log, bọc transaction cho Watchdog ở Bước 3.

---

### DEF-REV6.2.2-01: Nhận định Sai lầm về Phạm vi Cách ly Advisory Lock Giữa các Database Cụm PostgreSQL
- **Defect ID:** `DEF-REV6.2.2-01`
- **Mô tả:** Bản thiết kế cũ nhận định PostgreSQL không cô lập Advisory Lock giữa các database trên cùng cluster. Thực tế trong `pg_locks`, cột `database` lưu OID của database hiện tại; hai database khác nhau không bao giờ bị xung đột cùng một lock key. Nguy cơ xung đột chỉ tồn tại giữa các thành phần trong cùng một database `bestsell_v2`.
- **Mức độ rủi ro (Severity):** **MEDIUM**
- **Nguyên nhân cốt lõi (Root Cause):** Hiểu chưa đầy đủ về cấu trúc bảng khóa `pg_locks` và cơ chế Lock Manager của PostgreSQL kernel.
- **Thiết kế xử lý (Proposed Design):** Đính chính chuẩn xác phạm vi database-scoped; chuẩn hóa bảng quy ước namespace đủ 5 cột (`Lock Name`, `Database Scope`, `Lock Key`, `Lock Type`, `Purpose`); kiểm tra đồng thời `database = current_database()` và `objsubid = 1`.
- **Script liên quan:** Tài liệu thiết kế `BS-V2-ARCH-26`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / DOCUMENTED**
- **Điều kiện để đóng defect:** Chuẩn hóa toàn bộ tài liệu thiết kế Rev 6.2.2.

---

### DEF-REV6.2.2-02: Tính chất Reentrant của Session Lock Tiềm ẩn Rủi ro Acquire Nhiều Lần Không Nhả và Thiếu Xác nhận Cleanup
- **Defect ID:** `DEF-REV6.2.2-02`
- **Mô tả:** Session-level advisory lock trong PostgreSQL có tính chất reentrant (gọi acquire $N$ lần thì phải gọi unlock $N$ lần mới nhả hoàn toàn). Nếu migration runner acquire nhiều lần sẽ gây rò rỉ khóa. Ngoài ra, việc đóng socket không bảo đảm backend chết ngay lập tức.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Bỏ qua cơ chế reference count nội bộ của PostgreSQL session-level lock và giả định ngây thơ về việc đóng TCP socket.
- **Thiết kế xử lý (Proposed Design):** Áp dụng **Phương án A – Single Acquire Policy** (acquire đúng 1 lần khi bắt đầu, kiểm tra tránh duplicate, unlock đúng 1 lần khi kết thúc); chuẩn hóa 3 trạng thái cleanup (A: Command Sent, B: Confirmed Success, C: Backend Reaped by Kernel); bắt buộc tra cứu `pg_locks` trước khi trả connection về pool; nếu không xác minh được thì phải hủy physical connection (`connection.destroy()`). Phân biệt rành mạch ROLLBACK không giải phóng session-level lock.
- **Script liên quan:** `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / TEST DESIGNED**
- **Điều kiện để đóng defect:** Cập nhật script 04 và client runner tuân thủ Single Acquire Policy ở Bước 3.

---

### DEF-REV6.2.2-03: Rủi ro Race Condition khi Terminate Backend Do PID Recycling ở OS và PostgreSQL Engine
- **Defect ID:** `DEF-REV6.2.2-03`
- **Mô tả:** Hàm `pg_terminate_backend(pid)` không có điều kiện nguyên tử (chỉ nhận `pid`, không nhận `backend_start`). Nếu session cũ kết thúc và OS cấp phát lại đúng PID đó cho một backend mới của khách hàng, lệnh terminate sẽ giết nhầm backend mới.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Giới hạn thiết kế của hàm quản trị `pg_terminate_backend()` trong PostgreSQL core.
- **Thiết kế xử lý (Proposed Design):** Áp dụng nghiêm ngặt nguyên tắc `WATCHDOG_ACTION = REQUIRE_OPERATOR_CONFIRMATION` và `WATCHDOG_AUTOMATIC_TERMINATION = DISABLED`; chuẩn hóa 3 chính sách (ACTIVE, STALE, TERMINATION REVIEW REQUIRED); công khai thừa nhận rủi ro PID recycling là `PID_REUSE_RACE = RESIDUAL RISK` do PostgreSQL không có điều kiện nguyên tử kèm `backend_start` trong hàm `pg_terminate_backend(pid)`.
- **Script liên quan:** `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / OPERATOR CONFIRM / RESIDUAL RISK**
- **Điều kiện để đóng defect:** Cập nhật thủ tục Watchdog không tự động terminate, yêu cầu operator confirmation ở Bước 3.

---

### DEF-REV6.2.2-04: Khóa `xact_lock` của Watchdog Bị Giải phóng Ngay Lập tức Nếu Chạy Dưới Chế độ Autocommit
- **Defect ID:** `DEF-REV6.2.2-04`
- **Mô tả:** Gọi `SELECT pg_try_advisory_xact_lock(...)` trong chế độ autocommit sẽ khiến transaction ngầm tự commit ngay khi câu lệnh kết thúc, làm nhả khóa sau micro-giây và mất hoàn toàn khả năng bảo vệ đơn thể cho các bước quét sau.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Vòng đời của transaction-level advisory lock gắn liền với transaction block.
- **Thiết kế xử lý (Proposed Design):** Bắt buộc sử dụng khối giao dịch tường minh `BEGIN ... COMMIT` cho Watchdog; không commit giữa chừng khi quét; nhưng bắt buộc phải commit/rollback ngay khi chuyển sang trạng thái chờ operator xác nhận để tránh transaction dài gây bloat DB / chặn autovacuum.
- **Script liên quan:** `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / SPECIFIED**
- **Điều kiện để đóng defect:** Cập nhật thủ tục Watchdog dùng explicit transaction block ở Bước 3.

---

### DEF-REV6.2.2.1-01: Thiếu Cơ chế Serialize Thao tác Acquire trong Migration Runner Dẫn Đến Nguy cơ Duplicate Acquire
- **Defect ID:** `DEF-REV6.2.2.1-01`
- **Mô tả:** Chỉ kiểm tra `pg_locks` trước khi gọi `pg_try_advisory_lock()` không đủ để ngăn chặn 2 tác vụ bất đồng bộ trong cùng ứng dụng cùng acquire lock trên cùng một physical connection. Do tính reentrant của PostgreSQL session-level lock, cùng một session có thể acquire lock nhiều lần khiến 1 lần unlock không giải phóng hoàn toàn lock.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Chưa thiết kế cơ chế serialize thao tác acquire trong Migration Runner và chưa phân định các tầng serialization (in-process vs multi-instance vs database connection).
- **Thiết kế xử lý (Proposed Design):** Thiết lập cơ chế serialize 3 tầng; quy trình 13 bước nghiêm ngặt; In-process Mutex / Critical Section cho từng physical connection; xác định PostgreSQL Advisory Lock `8583000000000001::bigint` là lớp điều phối cuối cùng giữa các application instances; công bố: `MIGRATION_LOCK_POLICY = SINGLE_ACQUIRE`, `SESSION_LOCK_REENTRANCY = EXPLICITLY_CONTROLLED`, `RUNNER_SINGLE_ACQUIRE_ENFORCEMENT = DESIGNED, NOT IMPLEMENTED`.
- **Script liên quan:** Migration Runner & `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / DESIGNED, NOT IMPLEMENTED**
- **Điều kiện để đóng defect:** Triển khai module Migration Runner với In-process Mutex và Single Acquire Policy ở Bước 3.

---

### DEF-REV6.2.2.1-02: Tuyên bố Sai lầm về Khả năng Loại bỏ Hoàn toàn Race Condition khi Terminate Backend
- **Defect ID:** `DEF-REV6.2.2.1-02`
- **Mô tả:** Bản thiết kế Rev 6.2.2 tuyên bố việc đối soát `backend_start` loại bỏ hoàn toàn 100% rủi ro PID recycling. Thực tế PostgreSQL không có lệnh hủy nguyên tử kèm `backend_start` nên khoảng thời gian giữa SELECT và phát tín hiệu ngắt vẫn tồn tại race condition.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Đánh giá quá lạc quan về khả năng bảo vệ của câu lệnh SELECT có điều kiện trước hạn chế kiến trúc của hàm `pg_terminate_backend()`.
- **Thiết kế xử lý (Proposed Design):** Thu hồi tuyên bố 100% an toàn; ghi nhận chuẩn xác: `PID_REUSE_RACE = RESIDUAL RISK`; giữ nguyên quy tắc an toàn: `WATCHDOG_ACTION = REQUIRE_OPERATOR_CONFIRMATION` và `WATCHDOG_AUTOMATIC_TERMINATION = DISABLED`; nếu không đủ tin cậy thì yêu cầu operator can thiệp thủ công từ hệ điều hành.
- **Script liên quan:** Watchdog & `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / RESIDUAL RISK CONFIRMED**
- **Điều kiện để đóng defect:** Cập nhật hồ sơ thiết kế và tài liệu vận hành SRE ở Bước 3.

---

### DEF-REV6.2.2.1-03: Ranh giới Giao dịch của DISCARD ALL và Cú pháp Watchdog Chưa Chuẩn hóa PL/pgSQL
- **Defect ID:** `DEF-REV6.2.2.1-03`
- **Mô tả:** Đề xuất chạy `DISCARD ALL` nhưng chưa làm rõ lệnh này bị cấm chạy trong transaction block (`ERROR: 25001: DISCARD ALL cannot run inside a transaction block`); ví dụ Watchdog chứa các lệnh IF/RETURN/RAISE NOTICE nhưng trình bày như SQL thông thường ngoài khối lệnh PL/pgSQL.
- **Mức độ rủi ro (Severity):** **MEDIUM**
- **Nguyên nhân cốt lõi (Root Cause):** Bỏ qua quy tắc giao dịch của lệnh `DISCARD ALL` và quy chuẩn cú pháp của PostgreSQL procedural language.
- **Thiết kế xử lý (Proposed Design):** Quy định rõ `DISCARD ALL` chỉ được chạy sau khi kết thúc transaction (COMMIT/ROLLBACK); chuẩn hóa quy trình cleanup 9 bước và phân định 4 trạng thái độc lập; chuyển ví dụ Watchdog thành khối `DO $$ ... $$;` chuẩn PL/pgSQL 100%, phân tích vòng đời tự nhả lock khi DO block kết thúc.
- **Script liên quan:** Tài liệu thiết kế `BS-V2-ARCH-26`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / DOCUMENTED**
- **Điều kiện để đóng defect:** Chuẩn hóa toàn bộ tài liệu thiết kế Rev 6.2.2.1.

---

### DEF-REV6.2.2.2-01: Mâu thuẫn Kiến trúc Giữa Dedicated Physical Connection và Cơ chế Hoàn trả Connection Pool
- **Defect ID:** `DEF-REV6.2.2.2-01`
- **Mô tả:** Bản thiết kế cũ vừa mô tả Migration Runner sử dụng dedicated physical connection không qua pooling, vừa mô tả sau khi hoàn thành có thể trả về pool mà không làm rõ cơ chế quản lý lease và lifecycle.
- **Mức độ rủi ro (Severity):** **MEDIUM**
- **Nguyên nhân cốt lõi (Root Cause):** Chưa phân tích và so sánh rạch ròi giữa 2 mô hình (Dedicated Connection vs Exclusive Pool Lease).
- **Thiết kế xử lý (Proposed Design):** Phân tích so sánh 6 tiêu chí; lựa chọn mô hình chuẩn hóa **Exclusive Connection Lease từ Dedicated Admin Pool** cho BestSell V2 (thuê độc quyền trong suốt migration, cấm chia sẻ, chỉ trả về pool ở Nhánh A sau khi xác minh sạch, tiêu hủy connection ở Nhánh B nếu lỗi); công bố: `MIGRATION_CONNECTION_STRATEGY = DESIGNED, NOT IMPLEMENTED`.
- **Script liên quan:** Migration Runner & Tài liệu thiết kế `BS-V2-ARCH-26`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / DESIGNED, NOT IMPLEMENTED**
- **Điều kiện để đóng defect:** Triển khai module Migration Runner và Connection Pool cấu hình Exclusive Lease ở Bước 3.

---

### DEF-REV6.2.2.2-02: Mô tả Sai Lầm Rằng Hàm `pg_try_advisory_lock()` Tự Động Phát Sinh Mã Lỗi SQLSTATE `55P03`
- **Defect ID:** `DEF-REV6.2.2.2-02`
- **Mô tả:** Tài liệu mô tả khi `pg_try_advisory_lock()` trả FALSE thì tự động phát sinh lỗi `55P03`. Thực tế hàm này là non-blocking và chỉ trả về BOOLEAN (`TRUE`/`FALSE`), không tự ném exception. Ngoài ra, việc xử lý khi nhận FALSE cần cấm gọi unlock và có thể trả connection sạch về pool.
- **Mức độ rủi ro (Severity):** **MEDIUM**
- **Nguyên nhân cốt lõi (Root Cause):** Nhầm lẫn giữa kết quả trả về của hàm PostgreSQL core với xử lý lỗi ở tầng ứng dụng (Application-level exception handling).
- **Thiết kế xử lý (Proposed Design):** Đính chính chuẩn xác: `pg_try_advisory_lock()` chỉ trả về BOOLEAN; khi nhận `FALSE`: Session chưa hề sở hữu lock $\rightarrow$ cấm gọi unlock, không chuyển trạng thái sang RUNNING, không chạy migration. Phân tích 2 chiến lược Fail-Fast vs Bounded Retry; làm rõ lỗi 55P03 là do Migration Runner hoặc PL/pgSQL chủ động ném ra. Khi FALSE, connection vẫn sạch nên hoàn trả về pool an toàn, không đóng connection.
- **Script liên quan:** Migration Runner & `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / SPECIFIED**
- **Điều kiện để đóng defect:** Cập nhật script 04 và logic runner xử lý boolean return code ở Bước 3.

---

### DEF-REV6.2.2.2-03: Chưa Tách Bạch Hai Nhánh Cleanup Thành Công vs Thất Bại và Nhầm Lẫn về Yêu Cầu Kết Thúc Backend
- **Defect ID:** `DEF-REV6.2.2.2-03`
- **Mô tả:** Bản thiết kế cũ chưa tách rạch ròi quy trình cleanup thành công và thất bại; yêu cầu backend phải kết thúc ngay cả khi đã unlock thành công và trả connection về pool (đi ngược lại bản chất connection pooling).
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Chưa phân định rõ ranh giới giữa connection pooling thông thường và cơ chế xử lý sự cố cưỡng chế (error teardown).
- **Thiết kế xử lý (Proposed Design):** Tách bạch rõ 2 nhánh độc lập: Nhánh A (Cleanup Thành công - thỏa mãn 8 điều kiện, trả connection về pool, backend tiếp tục tồn tại bình thường) vs Nhánh B (Cleanup Thất bại - unlock false / kẹt lock / mất mạng, tiêu hủy physical connection khỏi pool, theo dõi backend kết thúc để kernel thu hồi lock); thiết lập Ma trận trạng thái Cleanup 7 tình huống và phân biệt 6 trạng thái kỹ thuật độc lập.
- **Script liên quan:** Migration Runner & `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / DOCUMENTED**
- **Điều kiện để đóng defect:** Cập nhật quy trình cleanup 2 nhánh trong runner và test suite ở Bước 3.

---

### DEF-REV6.2.2.3-01: Thiếu Đặc Tả Tương Thích Giữa Session Lock và PgBouncer Transaction Pooling
- **Defect ID:** `DEF-REV6.2.2.3-01`
- **Mô tả:** Bản thiết kế chưa quy định rõ tính tương thích giữa Session-level Advisory Lock với các chế độ pooling của PostgreSQL; chưa có lệnh cấm PgBouncer Transaction Pooling khi chạy Migration Runner.
- **Mức độ rủi ro (Severity):** **HIGH**
- **Nguyên nhân cốt lõi (Root Cause):** Chưa phân tích rủi ro mất session-pinning của PgBouncer Transaction Pooling khi chạy nhiều batch qua các lệnh COMMIT độc lập.
- **Thiết kế xử lý (Proposed Design):** Bổ sung mục bắt buộc "MIGRATION RUNNER – CONNECTION POOLER COMPATIBILITY"; khẳng định chỉ hỗ trợ Direct Connection hoặc Session Pooling; cấm tuyệt đối PgBouncer Transaction Pooling; yêu cầu ghim chặt physical backend session; công bố: `MIGRATION_POOLER_COMPATIBILITY = NOT VERIFIED`.
- **Script liên quan:** Kiến trúc Pooler & Migration Runner
- **Trạng thái thẩm định:** **DESIGN COMPLETE / NOT VERIFIED**
- **Điều kiện để đóng defect:** Kiểm tra cấu hình PgBouncer thực tế tại môi trường production ở Bước 3.

---

### DEF-REV6.2.2.3-02: Giải Thích Chưa Đầy Đủ Về SQLSTATE 55P03 Dễ Gây Hiểu Nhầm Về Hành Vi PostgreSQL Engine
- **Defect ID:** `DEF-REV6.2.2.3-02`
- **Mô tả:** Tài liệu chưa phân định rõ 3 trường hợp kỹ thuật: Case A (hàm trả BOOLEAN FALSE không tự ném lỗi), Case B (PostgreSQL tự sinh 55P03 khi NOWAIT hoặc vượt lock_timeout), và Case C (ứng dụng chủ động ném ngoại lệ 55P03).
- **Mức độ rủi ro (Severity):** **MEDIUM**
- **Nguyên nhân cốt lõi (Root Cause):** Diễn đạt khái quát chưa bóc tách giữa cơ chế trả mã của database engine và xử lý ngoại lệ ở application code.
- **Thiết kế xử lý (Proposed Design):** Phân định rạch ròi 3 trường hợp Case A, Case B, Case C; khẳng định `pg_try_advisory_lock()` trả FALSE không tự sinh 55P03; cấm unlock khi nhận FALSE; làm rõ nguồn gốc của 55P03.
- **Script liên quan:** Migration Runner & `04_multi_phase_migration_and_quarantine.sql`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / SPECIFIED**
- **Điều kiện để đóng defect:** Đồng bộ tài liệu và logic xử lý lỗi runner ở Bước 3.

---

### DEF-REV6.2.2.3-03: Thiếu Sót Nội Dung Thiết Kế Watchdog PL/pgSQL Khi Đưa Vào Bảng 6 Trạng Thái Kỹ Thuật
- **Defect ID:** `DEF-REV6.2.2.3-03`
- **Mô tả:** Bản Rev 6.2.2.2 khi bổ sung bảng 6 trạng thái kỹ thuật đã vô tình lược bỏ ví dụ khối PL/pgSQL `DO $$ ... $$;` và các phân tích vòng đời Watchdog của Rev 6.2.2.1.
- **Mức độ rủi ro (Severity):** **MEDIUM**
- **Nguyên nhân cốt lõi (Root Cause):** Thay thế nhầm lẫn giữa hai nội dung bổ trợ cho nhau trong quá trình chỉnh sửa tài liệu.
- **Thiết kế xử lý (Proposed Design):** Khôi phục đầy đủ toàn văn thiết kế Watchdog từ Rev 6.2.2.1 (ví dụ khối PL/pgSQL DO hợp lệ 100%, 3 chính sách, 5 bước kiểm tra trước khi terminate thủ công) ĐỒNG THỜI bảo toàn nguyên vẹn Bảng ma trận 6 trạng thái kỹ thuật của Rev 6.2.2.2.
- **Script liên quan:** Tài liệu thiết kế `BS-V2-ARCH-26`
- **Trạng thái thẩm định:** **DESIGN COMPLETE / DOCUMENTED**
- **Điều kiện để đóng defect:** Khôi phục trọn vẹn trong toàn bộ hồ sơ thiết kế Rev 6.2.2.3.

---

## 5. TỔNG HỢP DANH SÁCH LỖI THEO MỨC ĐỘ NGHIÊM TRỌNG (38 DEFECTS ĐÃ KIỂM KÊ)

```text
+---------------------------------------------------------------------------------------------------+
| MỨC ĐỘ        | MÃ LỖI         | TÓM TẮT NỘI DUNG LỖI                                             |
+---------------------------------------------------------------------------------------------------+
| CRITICAL (14) | DEF-15.8.3-01  | Mã nguồn dùng MD5 thay vì HMAC-SHA256 như báo cáo công bố.        |
|               | DEF-15.8.3-02  | Chữ ký Context bỏ sót role và website_ids, gây leo thang quyền.   |
|               | DEF-15.8.3-03  | Tự gán store_manager khi thiếu vai trò (Lỗ hổng Fail-Open).      |
|               | DEF-15.8.3-12  | Caller Impersonation trên p_user_id thiếu Backend Identity Proof. |
|               | DEF-REV2-02    | Rủi ro lộ khóa Keyring qua các loại backup (Physical/Snapshot).   |
|               | DEF-REV2-03    | DDL Rollback đòi hỏi ACCESS EXCLUSIVE; sót tracking bảng orders.  |
|               | DEF-REV3-02    | Rủi ro lộ Master Encryption Key qua biến GUC và SQL Injection.    |
|               | DEF-REV3-04    | Nguy cơ lọt đơn hàng lùi ngày khi rollback; bỏ sót khóa orders.   |
|               | DEF-REV5-01    | Mâu thuẫn kiến trúc HMAC Key Lifecycle và ranh giới tin cậy.     |
|               | DEF-REV5-02    | Gián đoạn vòng đời Mutation Tracking sau Migration COMPLETED.     |
|               | DEF-REV6-01    | Nguy cơ Signing Oracle khi bestsell_app gọi hàm ký context.       |
|               | DEF-REV6-02    | Bỏ sót biến động khi nhiều migration mở rollback window cùng lúc. |
|               | DEF-REV6.1-01  | Nguy cơ Signing Oracle và thiếu xác thực danh tính caller.        |
|               | DEF-REV6.2-01  | Signing Oracle hiện hữu do bestsell_app có quyền gọi hàm ký.      |
+---------------------------------------------------------------------------------------------------+
| HIGH (18)     | DEF-15.8.3-04  | maintenance_mode_active chỉ là cờ, thiếu Write Gate chặn race.    |
|               | DEF-15.8.3-05  | admin_terminate_abandoned_migration_session thiếu phân quyền gọi. |
|               | DEF-15.8.3-06  | check_composite_fk_exists bỏ qua kiểm tra cờ convalidated = true. |
|               | DEF-15.8.3-13  | Thiếu drain transaction và lock_timeout gây nguy cơ kẹt rollback. |
|               | DEF-15.8.3-14  | Secret tĩnh lưu trong database, thiếu vòng đời Key Rotation động. |
|               | DEF-REV2-01    | Nhánh thoát sớm (early-exit) theo độ dài trong Constant-Time.     |
|               | DEF-REV2-04    | Kẹt session-level advisory lock trong pool khi procedure lỗi.     |
|               | DEF-REV2-05    | Mập mờ ranh giới giữa GUC Integrity và Caller Authentication.     |
|               | DEF-REV2-06    | Thiếu fixed search_path trong SECURITY DEFINER (CVE-2018-1058).   |
|               | DEF-REV3-01    | Lỗi runtime Out-of-Bounds do dùng coalesce trong Constant-Time.   |
|               | DEF-REV3-03    | Mất đồng bộ tài liệu và Script 04 về trigger orders.              |
|               | DEF-REV3-05    | Lỗ hổng tiềm ẩn CVE-2018-1058 và quyền CREATE trên public.       |
|               | DEF-REV5-03    | Kẹt lock trong connection pool và tắc nghẽn concurrency lock.     |
|               | DEF-REV6-03    | Xung đột cơ chế khóa giữa Migration Batching và Rollback.         |
|               | DEF-REV6.1-02  | Thiếu cơ chế thực tế để PG truy cập MEK ngoài OS và giải mã GCM.  |
|               | DEF-REV6.1-03  | Race condition khởi động migration và rủi ro PID recycling.       |
|               | DEF-REV6.2-02  | Sai lệch giữa thiết kế mục tiêu và plaintext secret Script 06.    |
|               | DEF-REV6.2-03  | Xung đột băm khóa 32-bit, thiếu tx boundary watchdog, sai session.|
+---------------------------------------------------------------------------------------------------+
| MEDIUM (5)    | DEF-15.8.3-07  | TC-07 cập nhật status không đổi, không test thay đổi role_id.     |
|               | DEF-15.8.3-08  | TC-08 chưa test vector sửa GUC sau khi đã có context hợp lệ.      |
|               | DEF-15.8.3-09  | Bộ test thiếu kịch bản cho 3 trong 4 Composite Foreign Keys.      |
|               | DEF-15.8.3-10  | REVOKE DELETE chưa thu hồi từ role PUBLIC.                        |
|               | DEF-15.8.3-15  | customers.website_id NOT NULL mâu thuẫn BR-CUST-001 khi đa web.   |
+---------------------------------------------------------------------------------------------------+
| LOW (1)       | DEF-15.8.3-11  | Cleanup test chưa bọc trong finally, nguy cơ kẹt trạng thái test. |
+---------------------------------------------------------------------------------------------------+
```

---

## 6. DANH SÁCH ĐỀ XUẤT SỬA CHỮA KỸ THUẬT CHO BƯỚC 2 & BƯỚC 3

1. **Chuẩn hóa Chữ ký Mật mã (DEF-01 & DEF-02):**
   - Đưa đầy đủ 7 thành phần vào Canonical Payload: `tenant_id | user_id | role | is_owner | website_id | sorted_authorized_website_ids | backend_pid`.
   - Sử dụng chuẩn HMAC-SHA256 thực sự (thông qua `pgcrypto` hoặc `sha256(payload || secret)` chuẩn hóa).
2. **Triệt tiêu lỗ hổng Fail-Open (DEF-03):**
   - Ném ngoại lệ `SECURITY ACCESS DENIED` ngay lập tức nếu user không có role hợp lệ trong Tenant.
3. **Thiết lập Khóa ghi vật lý chống Race Condition (DEF-04):**
   - Áp dụng `LOCK TABLE public.order_items, public.product_variants IN EXCLUSIVE MODE;` trong transaction Rollback để loại trừ hoàn toàn race condition ghi dữ liệu giữa bước kiểm tra và bước DROP COLUMN.
4. **Phân quyền chặt chẽ thủ tục ngắt session (DEF-05):**
   - `REVOKE ALL ON PROCEDURE public.admin_terminate_abandoned_migration_session() FROM PUBLIC;`
   - Chỉ cấp quyền thực thi cho `bestsell_owner` hoặc superuser.
5. **Kiểm tra cờ `convalidated` trong Catalog (DEF-06):**
   - Cập nhật hàm `check_composite_fk_exists` bổ sung điều kiện `AND convalidated = true`.
6. **Nâng cấp toàn diện Test Suite (DEF-07, 08, 09, 10, 11):**
   - Viết lại TC-07 thử đổi `role_id` thành Admin và bắt chặn.
   - Viết lại TC-08 thử đổi GUC sau khi có context và bắt chặn 0 rows.
   - Bổ sung đủ test cho 4 Composite FKs.
   - Thu hồi DELETE từ cả PUBLIC.
   - Bọc toàn bộ cleanup test trong `finally`.

---

## 7. CÁC VẤN ĐỀ CẦN CHỦ ĐẦU TƯ QUYẾT ĐỊNH VÀ PHÊ DUYỆT

Kính trình Chủ đầu tư xem xét và cho ý kiến chỉ đạo đối với 4 quyết định kỹ thuật:

1. **Quyết định 1: Lựa chọn Extension mật mã cho PostgreSQL 16:**
   - *Phương án 1A (Khuyến nghị):* Cho phép sử dụng extension `pgcrypto` (`CREATE EXTENSION IF NOT EXISTS pgcrypto;`) để sử dụng hàm chuẩn `hmac(payload, secret, 'sha256')`.
   - *Phương án 1B:* Nếu môi trường cấm cài extension, sử dụng hàm băm tích hợp sẵn của PostgreSQL core: `sha256(payload::bytea)` kết hợp khóa bí mật (Salted SHA-256).
2. **Quyết định 2: Cơ chế khóa ghi vật lý (Write Gate) khi Rollback:**
   - *Phương án 2A (Khuyến nghị):* Sử dụng lệnh `LOCK TABLE ... IN EXCLUSIVE MODE` trong transaction của Rollback. Phương án này ngăn chặn 100% race condition mà không cần tạo thêm trigger tạm thời.
   - *Phương án 2B:* Tạo trigger Write Gate cưỡng chế chặn câu lệnh INSERT/UPDATE khi `maintenance_mode_active = TRUE`.
3. **Quyết định 3: Ranh giới tin cậy của tham số `p_user_id`:**
   - Xác nhận: Ở Giai đoạn 2 (khi chưa có Backend NestJS), việc truyền `p_user_id` vào database được ghi nhận là **DEPENDENCY NOT EXECUTED** và sẽ được bảo vệ bằng chữ ký JWT ở Giai đoạn 3.
4. **Quyết định 4: Quy tắc BR-CUST-001 trong Schema đóng băng:**
   - Xác nhận tiếp tục duy trì trạng thái **ĐÁP ỨNG MỘT PHẦN** (xem `customers.website_id` là website đăng ký gốc, phân quyền tra cứu tập trung qua RLS cho Tenant Owner / Admin / Store Manager) và dời việc chuyển `website_id` thành nullable sang Giai đoạn 3 khi mở băng schema.

---

## 8. ĐIỂM DỪNG BẮT BUỘC CỦA BƯỚC 1 (AUDIT)

- Ban Kỹ thuật **CHÍNH THỨC DỪNG TẠI ĐÂY**, hoàn thành trọn vẹn **Bước 1 – Audit**.
- **Chưa có bất kỳ dòng mã nguồn nào bị thay đổi.**
- Kính trình Chủ đầu tư xem xét Báo cáo Rà soát, Bảng Ghi nhận Lỗi (Defect Register) và cho ý kiến chỉ đạo đối với 4 vấn đề kỹ thuật tại Mục 7 để Ban Kỹ thuật chuyển sang **Bước 2 (Security Context Design)** và **Bước 3 (Targeted Corrective Patch)**.

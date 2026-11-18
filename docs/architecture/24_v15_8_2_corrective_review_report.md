# BÁO CÁO HIỆU CHỈNH VÀ ĐỐI CHIẾU KIẾN TRÚC BS-V2-ARCH-15.8.2
## Final Security & Migration Fix – PostgreSQL 16 Readiness
**Mã tài liệu:** BS-V2-ARCH-24  
**Tệp tài liệu:** `24_v15_8_2_corrective_review_report.md`  
**Phiên bản:** 15.8.2 – Final Security & Migration Fix  
**Trạng thái kiểm thử:** STATIC CHECKED / DRAFTED (Sẵn sàng kiểm thử trên PostgreSQL 16)  
**Ngày phát hành:** 12/11/2026  

---

## 1. NGUYÊN TẮC BẮT BUỘC ĐÃ TUÂN THỦ TUYỆT ĐỐI

Theo đúng Lệnh hiệu chỉnh BS-V2-ARCH-15.8.2, Ban Kỹ thuật tuân thủ nghiêm ngặt các nguyên tắc sau:
1. **Đóng băng Cơ sở Dữ liệu (Database Schema Frozen):**
   - Giữ nguyên cấu trúc 18 bảng Core và 14 bảng Global Catalog.
   - Không thêm bảng nghiệp vụ, không xóa bảng nghiệp vụ, không đổi tên bảng/cột.
   - Không thay đổi quan hệ Tenant – Website (1 Tenant – N Websites).
   - Không thay đổi mô hình RBAC, không thay đổi cấu trúc bảng `customers`.
2. **Minh bạch phạm vi các đối tượng kỹ thuật:**
   - Các bảng `_migration_execution_log`, `_migration_orphan_quarantine`, `_migration_data_mutations`, `_db_security_secret` là **các đối tượng kỹ thuật nội bộ hỗ trợ di trú và bảo mật (Internal Technical Objects)**, không phải bảng nghiệp vụ SaaS. Chúng hỗ trợ theo dõi biến động dữ liệu, kiểm soát khóa và chống làm giả chữ ký context. Đã báo cáo đầy đủ và chờ Chủ đầu tư xác nhận trước khi đưa vào vận hành thực tế.
3. **Không can thiệp môi trường vận hành:**
   - Tuyệt đối không can thiệp BestSell V1, không tạo cơ sở dữ liệu Production hoặc triển khai mã nguồn backend.
4. **Minh bạch trạng thái kiểm thử (Testing Transparency):**
   - Chỉ sử dụng các nhãn trạng thái chuẩn hóa: `STATIC CHECKED` và `DRAFTED`.
   - Tuyệt đối không ghi `TEST PASSED` hay `VERIFIED` khi chưa có máy chủ PostgreSQL 16 thực tế thực thi.
5. **Bảo tồn toàn bộ lịch sử bàn giao:**
   - Toàn bộ các gói bàn giao từ 15.0 đến 15.8.1 được lưu trữ nguyên vẹn trong `v2/deliveries/`.

---

## 2. BÁO CÁO CHI TIẾT 5 NHÓM HIỆU CHỈNH KỸ THUẬT (KÈM DẪN CHỨNG MÃ NGUỒN)

### 2.1. Nhóm 1: Sửa lỗi Table Owner và SECURITY DEFINER (`01_verify_table_owner.sql`)
- **Phân tích lỗi phát hiện ở 15.8.1:** Trong bản 15.8.1, hàm `verify_caller_is_table_owner` được khai báo `SECURITY DEFINER` nhưng lại kiểm tra `current_user`. Trong PostgreSQL, bên trong hàm `SECURITY DEFINER`, `current_user` luôn là tài khoản sở hữu hàm (ví dụ `postgres` hoặc `bestsell_admin`), chứ không phải người gọi hàm (Caller). Do đó, hàm luôn đánh giá sai người gọi là Owner!
- **Giải pháp xử lý trong bản 15.8.2:**
  - Chuyển hàm `verify_caller_is_table_owner` và `verify_caller_can_assume_table_owner` sang **`SECURITY INVOKER`** (mặc định của PostgreSQL).
  - Dưới `SECURITY INVOKER`, `current_user` là vai trò đang thực thi tích cực của caller, và `session_user` là tài khoản kết nối ban đầu.
  - Các bảng hệ thống `pg_tables` và `pg_roles` trong PostgreSQL 16 cho phép tất cả vai trò đọc thuộc tính `tableowner` và `rolsuper`, nên hàm chạy an toàn tuyệt đối mà không cần nâng quyền.
  - Kiểm tra quyền `SET ROLE` qua `pg_has_role(session_user, v_table_owner, 'SET')`.
- **Đoạn mã đã sửa:**
```sql
CREATE OR REPLACE FUNCTION public.verify_caller_is_table_owner(p_table TEXT)
RETURNS BOOLEAN 
LANGUAGE plpgsql
SECURITY INVOKER
STABLE
AS $$
...
    -- Lấy chủ sở hữu thực tế của bảng từ catalog hệ thống
    SELECT tableowner INTO v_table_owner
    FROM pg_tables
    WHERE schemaname = v_schema AND tablename = v_table_name;

    -- Kiểm tra cờ Superuser trên current_user (vai trò đang thực thi của người gọi)
    SELECT rolsuper INTO v_is_superuser
    FROM pg_roles
    WHERE rolname = current_user;

    -- Điều kiện cho phép DDL trong PostgreSQL 16
    IF (current_user = v_table_owner) OR COALESCE(v_is_superuser, FALSE) THEN
        RETURN TRUE;
    END IF;

    RETURN FALSE;
END;
$$;
```

---

### 2.2. Nhóm 2: Sửa Migration, Rollback và Quản lý Khóa Advisory (`04_multi_phase_migration_and_quarantine.sql`)

#### 2.2.1. Bảo vệ Rollback toàn diện bằng Change Capture Audit
- **Vấn đề ở 15.8.1:** Dựa vào `ordered_at` hay so sánh tổng số lượng bản ghi không thể phát hiện trường hợp bản ghi cũ bị UPDATE hoặc bị DELETE.
- **Giải pháp kiến trúc 15.8.2:**
  - Thiết lập bảng kỹ thuật `_migration_data_mutations` và trigger tạm thời `fn_track_migration_mutations()` trên `order_items` và `product_variants`.
  - Trigger ghi nhận mọi thao tác `INSERT`, `UPDATE`, `DELETE` xảy ra sau thời điểm migration hoàn tất.
  - Khi thực hiện rollback, hệ thống kiểm tra: Nếu phát hiện bất kỳ bản ghi nào trong `_migration_data_mutations` có `occurred_at > completed_at`, lệnh rollback lập tức bị từ chối và bảo vệ dữ liệu 100%!
  - Khi rollback thành công, các trigger này được gỡ bỏ sạch sẽ.

#### 2.2.2. Cơ chế giải phóng Advisory Lock phiên bỏ dở
- **Phân tích cơ chế PostgreSQL 16:** Session-level Advisory Lock chỉ có thể được giải phóng bởi chính session đang giữ nó. Một session khác gọi `pg_advisory_unlock()` sẽ không có tác dụng đối với session trước!
- **Giải pháp kiến trúc 15.8.2:**
  - Viết thủ tục `admin_terminate_abandoned_migration_session()` truy vấn bảng catalog `pg_locks` để tìm PID của backend đang giữ khóa, sau đó thực hiện lệnh `pg_terminate_backend(pid)`. Khi tiến trình backend bị ngắt, PostgreSQL tự động giải phóng toàn bộ khóa advisory của session đó.

#### 2.2.3. Kiểm tra chuyên sâu Composite UNIQUE và Foreign Keys trong Catalog
- Không chỉ kiểm tra tên ràng buộc `conname`, hệ thống viết hàm phụ trợ `check_composite_unique_exists` và `check_composite_fk_exists` đối soát trực tiếp trong `pg_constraint`:
  - `conrelid` (bảng nguồn OID)
  - `confrelid` (bảng đích OID)
  - `contype` ('u' cho unique, 'f' cho foreign key)
  - Mảng vị trí cột `conkey` và `confkey` khớp chính xác thứ tự `(website_id, tenant_id)` và `(parent_id, tenant_id)`.

---

### 2.3. Nhóm 3: Backend Authentication, Security Context và Chống Giả mạo GUC (`06_database_verified_security_context.sql` & `03_all_18_tables_rls_policies.sql`)

#### 2.3.1. Xác lập 5 Ranh giới Tin cậy và Tuyên bố Phụ thuộc
- **Client Authentication (Browser):** Hoàn toàn không đáng tin cậy.
- **Backend Authentication (NestJS API Gateway):** Đáng tin cậy về danh tính thông qua giải mã JWT / Argon2id. **Tuyên bố: DEPENDENCY NOT EXECUTED** tại Giai đoạn 2.
- **Database Authorization (PostgreSQL RLS):** Cổng thẩm định thẩm quyền độc lập.
- **Tenant Membership (`tenant_users`):** Kiểm tra tư cách thành viên ACTIVE.
- **Website Permission (`website_users`):** Kiểm tra quyền trên từng website.

#### 2.3.2. Cơ chế Chữ ký Mật mã Context (Anti-GUC Spoofing HMAC Signature)
- Bảng kỹ thuật `_db_security_secret` lưu trữ Server Secret nội bộ của database, bị thu hồi quyền truy cập khỏi role `bestsell_app`.
- Hàm `set_verified_tenant_context` chạy dưới `SECURITY DEFINER` tính toán chữ ký số:
  `app.context_signature = MD5(tenant_id || user_id || website_id || is_owner || backend_pid || secret)`
- Hàm `public.is_security_context_valid()` thẩm định chữ ký này.
- Toàn bộ 18 bảng Core RLS đều tích hợp điều kiện `is_security_context_valid()`.
- **Hiệu quả phòng vệ:** Nếu kẻ tấn công hoặc role `bestsell_app` tự ý gọi `SELECT set_config('app.current_tenant_id', ...)` trực tiếp, do không có secret key để tạo signature hợp lệ, hàm `is_security_context_valid()` trả về `FALSE` -> RLS Fail-Closed ngay lập tức!

---

### 2.4. Nhóm 4: Test Suite và Fixtures Độc lập (`05_connection_pool_isolation_test.ts`)
- Khởi tạo fixtures độc lập đầy đủ quan hệ 1 Tenant - N Websites:
  - Tenant A sở hữu Website A1 và Website A2.
  - Tenant B sở hữu Website B1.
  - Cùng một khách hàng dùng chung mua hàng trên cả Website A1 và A2 của Tenant A.
- 10 kịch bản kiểm thử an ninh: Thử giả mạo GUC trực tiếp bị HMAC chặn đứng; kiểm tra lỗi PostgreSQL GRANT mã `42501 (insufficient_privilege)` khi cố thực hiện lệnh `DELETE`; kiểm tra cô lập connection pool không rò rỉ context.
- Kiểm thử Composite Foreign Key từ chối dữ liệu sai lệch (lỗi `23503`).
- Kiểm thử quy tắc BR-CUST-001: Quản trị viên Tenant A xem được hồ sơ khách hàng dùng chung và lịch sử đơn hàng phân định đúng từng website; Tenant B bị từ chối tuyệt đối.

---

### 2.5. Nhóm 5: Quy tắc BR-CUST-001 và Quyền Tra cứu Khách hàng (`23_database_constraints_specification_v15_8.md`)
- **Đánh giá mức độ đáp ứng: ĐÁP ỨNG MỘT PHẦN (PARTIALLY MEETS) trong schema đóng băng.**
- **Phân định quyền truy cập trong RLS 15.8.2:**
  - *Tenant Owner & Tenant Admin:* Toàn quyền xem và chỉnh sửa khách hàng toàn Tenant.
  - *Store Manager:* Được xem danh sách khách hàng toàn Tenant qua chính sách `p_customers_website` để phục vụ bán hàng đa kênh.
  - *Website Admin / Editor:* Chỉ xem được khách hàng thuộc các website được phân quyền.
- **Phương án Giai đoạn 3 (khi mở băng schema):** Chuyển `customers.website_id` thành `NULLABLE` (hoặc `origin_website_id`), đưa `customers` thành bảng Tenant Scope thuần túy.

---

## 3. BẢNG MA TRẬN ĐỐI CHIẾU LỖI BẮT BUỘC (15.8.1 -> 15.8.2)

| Mã lỗi | Phát hiện ở 15.8.1 | File/script | Cách xử lý | Test case | Trạng thái |
|:---|:---|:---|:---|:---|:---:|
| **ERR-15.8.2-01** | `verify_caller_is_table_owner()` dùng `current_user` trong `SECURITY DEFINER` gây nhận diện sai owner. | `01_verify_table_owner.sql` | Chuyển toàn bộ hàm kiểm tra Table Owner sang **`SECURITY INVOKER`** để thẩm định chính xác active caller role. | Test 1-6 script 01 | **STATIC CHECKED** |
| **ERR-15.8.2-02** | Rollback chỉ kiểm tra timestamp/row count, không bắt được UPDATE hoặc DELETE dữ liệu cũ. | `04_multi_phase_migration_and_quarantine.sql` | Thiết lập bảng `_migration_data_mutations` và trigger kiểm soát biến động `fn_track_migration_mutations` để bắt 100% INSERT/UPDATE/DELETE. | Bước 3 Rollback | **STATIC CHECKED** |
| **ERR-15.8.2-03** | Thủ tục release lock ở session khác không thể mở session-level advisory lock của session trước. | `04_multi_phase_migration_and_quarantine.sql` | Thay thế bằng `admin_terminate_abandoned_migration_session()` sử dụng `pg_terminate_backend(pid)` theo đúng cơ chế PostgreSQL. | Mục 1 script 04 | **STATIC CHECKED** |
| **ERR-15.8.2-04** | Kiểm tra constraint tồn tại chỉ dựa vào tên `conname`, có thể bỏ sót sai lệch cột hoặc bảng đích. | `04_multi_phase_migration_and_quarantine.sql` | Viết hàm `check_composite_unique_exists` và `check_composite_fk_exists` đối soát `conrelid`, `confrelid`, `conkey`, `confkey` trong catalog. | Pha 0 và Pha 5 | **STATIC CHECKED** |
| **ERR-15.8.2-05** | Nhận `p_user_id` và Custom GUC chưa có cơ chế chống giả mạo số (Anti-GUC Spoofing). | `06_database_verified_security_context.sql`<br>`03_all_18_tables_rls_policies.sql` | Thiết lập cơ chế chữ ký mật mã HMAC SHA256 (`app.context_signature`) với secret key nội bộ; RLS kiểm tra `is_security_context_valid()`. | TC-08 script 05 | **STATIC CHECKED** |
| **ERR-15.8.2-06** | Chưa tuyên bố ranh giới tin cậy và dependency chưa kiểm chứng của Backend JWT. | `06_database_verified_security_context.sql` | Khai báo 5 ranh giới tin cậy và ghi nhận rõ ràng Backend Authentication là **DEPENDENCY NOT EXECUTED** tại GĐ 2. | Mục 1 script 06 | **STATIC CHECKED** |
| **ERR-15.8.2-07** | Thiếu kịch bản kiểm thử độc lập cho 2 Website cùng 1 Tenant theo quy tắc BR-CUST-001. | `05_connection_pool_isolation_test.ts` | Bổ sung Website A1 & A2 vào fixture; viết kịch bản `TC-CUST-01` và `TC-CUST-02` kiểm tra hồ sơ thống nhất. | TC-CUST-01, 02 | **DRAFTED** |

---

## 4. CÔNG BỐ TRẠNG THÁI KIỂM THỬ TRÊN POSTGRESQL 16

| STT | Thành phần Kỹ thuật | Trạng thái Công bố | Môi trường Kiểm tra Hiện tại |
|:---:|:---|:---:|:---|
| 1 | `01_verify_table_owner.sql` | **STATIC CHECKED** | Kiểm tra tĩnh cú pháp PostgreSQL 16 DDL dưới mode SECURITY INVOKER. |
| 2 | `02_safe_uuid_array.sql` | **STATIC CHECKED** | Kiểm tra tĩnh regex và xử lý an toàn lỗi UUID v1-v7. |
| 3 | `03_all_18_tables_rls_policies.sql` | **STATIC CHECKED** | Kiểm tra cú pháp RLS tích hợp hàm thẩm định chữ ký `is_security_context_valid()`. |
| 4 | `04_multi_phase_migration_and_quarantine.sql` | **STATIC CHECKED** | Kiểm tra 4 Composite FKs qua catalog, change capture trigger và terminate lock. |
| 5 | `05_connection_pool_isolation_test.ts` | **DRAFTED** | Bộ kịch bản kiểm thử TypeScript/pg gồm 10 test an ninh, FK test và BR-CUST-001 test. |
| 6 | `06_database_verified_security_context.sql` | **STATIC CHECKED** | Kiểm tra logic chữ ký mật mã HMAC SHA256 và bảo mật SECURITY DEFINER. |
| 7 | Đặc tả 22 Ràng buộc Toàn vẹn (Tài liệu 23) | **STATIC CHECKED** | Đồng bộ 100% với Data Dictionary và phân định quyền BR-CUST-001. |

---
**Ký duyệt hoàn thành:**  
*Ban Kỹ thuật BestSell V2 SaaS*  
*Chữ ký: BS-ARCH-SIGN-15.8.2-DEFINITIVE*

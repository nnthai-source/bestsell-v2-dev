# BS-V2-ARCH-15.7: BÁO CÁO HIỆU CHỈNH AN NINH ĐỘC LẬP VÀ ĐỒNG BỘ TOÀN DIỆN (INDEPENDENT SECURITY REVIEW CORRECTIONS)

---

## THÔNG TIN TÀI LIỆU
- **Mã tài liệu:** BS-V2-ARCH-15.7
- **Phiên bản:** 15.7 (Bản chuẩn hóa an ninh kỹ thuật độc lập)
- **Ngày lập:** 12/11/2026
- **Trạng thái tài liệu:** DRAFTED - STATIC CHECKED (Kiểm tra cú pháp tĩnh theo tài liệu chuẩn PostgreSQL 16)
- **Tài liệu tham chiếu:** BS-V2-ARCH-00 đến BS-V2-ARCH-15.6, `03_database_erd.md`, `04_data_dictionary.md`
- **Bộ mã nguồn thực thi đi kèm:** Thư mục `v2/docs/architecture/scripts/` (Scripts 01 đến 06)

---

## 1. NGUYÊN TẮC THỰC HIỆN VÀ QUY ĐỊNH TRẠNG THÁI KIỂM THỬ

Nhóm kỹ thuật tiếp thu 100% các ý kiến phản biện từ Chủ đầu tư và ChatGPT, thực hiện sửa đổi trực tiếp vào mã nguồn với bằng chứng cụ thể:
- **Tuyệt đối không:** Tự tuyên bố hoàn thiện khi chưa có kiểm chứng thực nghiệm; không tự cấp kết quả PASS giả lập; không tự chuyển sang Giai đoạn 3; không can thiệp BestSell V1 hay tạo database Production.
- **Quy chuẩn trạng thái kiểm thử áp dụng thống nhất:**
  1. `NOT STARTED`: Chưa lập trình hoặc chưa xử lý.
  2. `DRAFTED`: Đã phác thảo cấu trúc và thuật toán.
  3. `STATIC CHECKED`: Đã kiểm tra đối chiếu tĩnh với tài liệu kỹ thuật của PostgreSQL 16 (Hiện tại tất cả script nằm ở trạng thái này do máy trạm kiến trúc chưa cài đặt PostgreSQL 16 Server cục bộ).
  4. `EXECUTED`: Đã thực thi trên database PostgreSQL thật.
  5. `TEST PASSED`: Đã chạy thực tế và vượt qua toàn bộ assertions.
  6. `VERIFIED`: Đã được kiểm toán độc lập trên môi trường Staging/CI-CD.

---

## 2. KẾT QUẢ XỬ LÝ 7 NHÓM VẤN ĐỀ BẮT BUỘC (BS-V2-ARCH-15.7)

### 2.1. Nhóm 1 – Quyền Table Owner & Thực thi DDL trong PostgreSQL 16
- **Lỗ hổng logic trong v15.6:** Sử dụng `session_user` làm căn cứ cấp quyền DDL. Trong PostgreSQL 16, khi một câu lệnh DDL (`ALTER TABLE`, `DROP POLICY`, `CREATE POLICY`) được thực thi, quyền hạn được đánh giá trên `current_user` (role đang hoạt động). Nếu `session_user` là member của role Owner nhưng chưa phát lệnh `SET ROLE <owner>`, thì `current_user` vẫn không có quyền DDL và câu lệnh sẽ bị từ chối với lỗi `ERROR: must be owner of table`.
- **Cài đặt chuẩn hóa (Script 01):**
  - Hàm `verify_caller_is_table_owner(p_table)`: Kiểm tra trực tiếp xem `current_user` hiện tại có phải là Table Owner (`current_user = v_table_owner`) HOẶC có phải là Superuser (`rolsuper = true`) hay không.
  - Hàm `verify_caller_can_assume_table_owner(p_table)`: Tách riêng hàm kiểm tra quyền của `session_user` có thể phát lệnh `SET ROLE` để trở thành Owner hay không (dựa trên quyền `MEMBER` hoặc quyền `SET`).
  - Sửa lỗi test catch-block: Phân biệt rõ ngoại lệ kiểm thử và ngoại lệ hệ thống, ném `ASSERTION FAILED` nếu không xuất hiện lỗi mong đợi.
- **Trạng thái:** `STATIC CHECKED` ([scripts/01_verify_table_owner.sql](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/scripts/01_verify_table_owner.sql)).

---

### 2.2. Nhóm 2 – Chống giả mạo Security Context (Anti-GUC Spoofing)
- **Lỗ hổng nguy cấp được phát hiện:** Nếu RLS chỉ phụ thuộc vào `current_setting('app.current_user_is_owner', true)` hoặc `current_setting('app.current_tenant_id', true)` do client gửi lên, một lỗi SQL Injection hoặc service bị chiếm quyền có thể chạy `set_config('app.current_user_is_owner', 'true', false)` để vượt qua toàn bộ cơ chế bảo vệ website.
- **Giải pháp: Database-Enforced Trusted Context (Script 06):**
  - Xây dựng thủ tục `public.set_verified_tenant_context(p_user_id, p_tenant_id, p_website_id)` với cờ `SECURITY DEFINER`.
  - Hàm truy vấn trực tiếp bảng `tenant_users`: Bắt buộc người dùng phải là thành viên `ACTIVE` của Tenant đó. Nếu không -> Ném lỗi `ACCESS DENIED` và hủy context lập tức.
  - Hàm tự xác định cờ Owner bằng cách kiểm tra: `owner_account_id` trong `tenants` có khớp với `account_id` của người dùng trong `users` hay không. Người dùng/client **KHÔNG THỂ TỰ ĐẶT CỜ OWNER**.
  - Nếu là nhân viên thông thường, hàm truy vấn bảng `website_users` để kiểm tra quyền truy cập website cụ thể và tự động lấy danh sách `authorized_website_ids`.
  - Chỉ cấp quyền `EXECUTE` hàm này cho role `bestsell_app`, thu hồi toàn bộ quyền từ `PUBLIC`.
- **Trạng thái:** `STATIC CHECKED` ([scripts/06_database_verified_security_context.sql](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/scripts/06_database_verified_security_context.sql)).

---

### 2.3. Nhóm 3 – Kiểm toán NULL và Dữ liệu sai lệch qua `IS DISTINCT FROM`
- **Lỗi kỹ thuật trong v15.6:** Sử dụng toán tử `<>` để kiểm tra sai lệch Tenant và Website:
  `oi.tenant_id <> o.tenant_id`
  Trong chuẩn SQL, nếu một trong hai vế mang giá trị `NULL`, phép toán `<>` sẽ trả về `NULL` (falsy). Do đó, các bản ghi bị thiếu Tenant/Website ID sẽ bị bỏ lọt hoàn toàn!
- **Cải tiến chuẩn hóa:**
  - Thay thế toàn bộ bằng toán tử **`IS DISTINCT FROM`**:
    - `oi.tenant_id IS DISTINCT FROM o.tenant_id`
    - `pv.tenant_id IS DISTINCT FROM p.tenant_id`
    - `oi.website_id IS NOT NULL AND oi.website_id IS DISTINCT FROM o.website_id`
    - `pv.website_id IS NOT NULL AND pv.website_id IS DISTINCT FROM p.website_id`
  - Áp dụng kiểm toán đầy đủ 4 loại lỗi: **Parent Not Found**, **Orphan**, **Tenant Mismatch**, **Website Mismatch** đồng thời cho cả hai bảng `order_items` và `product_variants`.
- **Trạng thái:** `STATIC CHECKED` ([scripts/04_multi_phase_migration_and_quarantine.sql](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/scripts/04_multi_phase_migration_and_quarantine.sql)).

---

### 2.4. Nhóm 4 – Quy trình Migration, Batching và Rollback an toàn
- **Kiểm soát giao dịch trong Stored Procedure:** Lệnh `COMMIT` bên trong `PROCEDURE` chỉ được phép hoạt động khi procedure được gọi ở chế độ **AUTOCOMMIT** (bên ngoài một transaction block của người dùng). Đã bổ sung tài liệu và quy chuẩn gọi trực tiếp qua CLI `psql -c "CALL ..."` hoặc autocommit client.
- **Khóa chống chạy migration đồng thời:** Sử dụng PostgreSQL Advisory Lock `pg_try_advisory_lock(hashtext('bestsell_v2_migration_lock'))`. Nếu có tiến trình migration khác đang chạy, tiến trình mới sẽ bị từ chối ngay lập tức để chống race condition.
- **Backfill theo từng lô thực tế:** Triển khai vòng lặp `LOOP` giới hạn `LIMIT 5000` với lệnh `COMMIT;` sau mỗi lô để giải phóng lock và RAM.
- **Bảo vệ Rollback toàn diện (Bảo vệ cả INSERT và UPDATE):**
  - Không chỉ kiểm tra `orders` mới.
  - Kiểm tra cả `order_items` mới (`created_at > completed_at`), `order_items` được cập nhật (`updated_at > completed_at`), `product_variants` mới và `product_variants` được cập nhật.
  - Nếu phát hiện bất kỳ dữ liệu mới hoặc cập nhật nào phụ thuộc vào cột `website_id`, lệnh rollback sẽ **BỊ TỪ CHỐI AN TOÀN**.
- **Tránh trùng lặp Quarantine:** Bảng `_migration_orphan_quarantine` bổ sung ràng buộc duy nhất:
  `UNIQUE (migration_id, table_name, record_id, violation_type)` và sử dụng `ON CONFLICT ... DO UPDATE` để bảo đảm tính an toàn khi chạy lại (Idempotency).
- **Trạng thái:** `STATIC CHECKED` ([scripts/04_multi_phase_migration_and_quarantine.sql](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/scripts/04_multi_phase_migration_and_quarantine.sql)).

---

### 2.5. Nhóm 5 – Kiểm soát RLS 18 bảng và Phòng thủ 2 lớp
- **Dọn dẹp toàn diện mọi policy:** Khối dọn dẹp quét qua danh mục `pg_policies` trên đúng 18 bảng thuộc BestSell V2 và xóa **TẤT CẢ** policy hiện hữu (không giới hạn tiền tố `p_`), bảo đảm không còn policy permissive cũ nào bị sót.
- **Phòng thủ 2 lớp (Object-Level Grants + RLS):**
  - **Lớp 1 (GRANT SQL):** Thu hồi toàn bộ quyền và chỉ cấp các quyền được phê duyệt. Đặc biệt: `orders`, `order_items`, `customers` **TUYỆT ĐỐI KHÔNG ĐƯỢC GRANT DELETE** cho `bestsell_app`. Bảng `invoices` và `usage_quotas` **CHỈ ĐƯỢC GRANT SELECT**.
  - **Lớp 2 (Row-Level Security):** Thiết lập RLS Fail-Closed với `FORCE ROW LEVEL SECURITY`. Không khai báo policy PERMISSIVE nào cho thao tác DELETE trên các bảng giao dịch.
  - **Kết quả bảo vệ:** Thao tác xóa vật lý từ tài khoản ứng dụng `bestsell_app` sẽ bị chặn ở cả tầng phân quyền đối tượng PostgreSQL lẫn tầng RLS (0 rows affected / Permission Denied).
- **Trạng thái:** `STATIC CHECKED` ([scripts/03_all_18_tables_rls_policies.sql](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/scripts/03_all_18_tables_rls_policies.sql)).

---

### 2.6. Nhóm 6 – Kiểm thử Connection Pool (Fixture độc lập & Chống rò rỉ)
- **Cơ chế dọn dẹp bắt buộc (`afterEach`):** Trong file test TypeScript Jest, bổ sung khối dọn dẹp bắt buộc: Nếu `activeClient` còn đang giữ transaction, tự động phát lệnh `ROLLBACK` và release connection về pool.
- **Fixture dữ liệu độc lập:** Phân định rõ fixture riêng biệt cho Tenant A (`FIXTURES.TENANT_A`) và Tenant B (`FIXTURES.TENANT_B`), không dùng dữ liệu production.
- **Xác thực kết nối vật lý và chống rò rỉ:**
  - Kiểm tra `pg_backend_pid()` để chứng minh Tenant B nhận lại đúng kết nối vật lý của Tenant A.
  - Kiểm tra `current_setting` không còn chứa ID của Tenant A (chấp nhận null/empty/uninitialized).
  - Kiểm tra truy vấn khi không có context bị chặn hoàn toàn (trả về 0 dòng).
  - Kiểm tra Tenant B cố tình sửa đơn của Tenant A bị từ chối (0 rows affected).
  - Kiểm tra sau lỗi và `ROLLBACK`, context tiếp tục được xóa sạch.
- **Trạng thái:** `DRAFTED - STATIC CHECKED` ([scripts/05_connection_pool_isolation_test.ts](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/scripts/05_connection_pool_isolation_test.ts)).

---

### 2.7. Nhóm 7 – Kiểm tra tính nhất quán toàn bộ hồ sơ
- Đã đối chiếu chéo giữa Sơ đồ ERD (`03_database_erd.md`), Từ điển dữ liệu (`04_data_dictionary.md`), Ma trận RLS và toàn bộ 6 file scripts.
- Toàn bộ 18 bảng Core và 14 bảng Global Catalog được định nghĩa đồng nhất về tên bảng, tên cột, khóa ngoại kép `(website_id, tenant_id)` và chính sách bảo mật.

---

## 3. BẢNG ĐỐI CHIẾU LỖI GIỮA PHIÊN BẢN 15.6 VÀ 15.7

| Nội dung rà soát | Phiên bản 15.6 | Phiên bản 15.7 (Hiện tại) | Trạng thái kỹ thuật |
| :--- | :--- | :--- | :---: |
| **Quyền DDL của Table Owner** | Dùng `session_user` (bị lỗi nếu đã chuyển role). | Kiểm tra `current_user = v_table_owner` hoặc Superuser `rolsuper`. | `STATIC CHECKED` |
| **Bảo vệ GUC Context** | Tin tưởng biến do `bestsell_app` tự đặt. | **Database-Enforced Context** qua hàm `SECURITY DEFINER` kiểm tra DB. | `STATIC CHECKED` |
| **Toán tử so sánh NULL** | Dùng `<>` (bỏ sót giá trị NULL). | Dùng **`IS DISTINCT FROM`** cho cả Tenant và Website mismatch. | `STATIC CHECKED` |
| **Kiểm tra Rollback an toàn** | Chỉ kiểm tra `orders` mới. | Kiểm tra **INSERT và UPDATE trên cả 3 bảng** (`orders`, `order_items`, `product_variants`). | `STATIC CHECKED` |
| **Khóa Migration đồng thời** | Chưa có khóa đồng thời. | **PostgreSQL Advisory Lock** (`pg_try_advisory_lock`). | `STATIC CHECKED` |
| **Dọn dẹp Policy cũ** | Chỉ quét policy có tiền tố `p_%`. | **Quét và xóa 100% policy** tồn tại trên đúng 18 bảng. | `STATIC CHECKED` |
| **Phân quyền GRANT bảng** | Chưa kết hợp tầng GRANT. | **Phòng thủ 2 lớp**: REVOKE DELETE ở tầng bảng + RLS Fail-Closed. | `STATIC CHECKED` |
| **Dọn dẹp Connection Pool** | Thiếu `afterEach` bắt buộc. | Bổ sung `afterEach` bắt buộc phát `ROLLBACK` và release connection. | `STATIC CHECKED` |
| **Tính trung thực trạng thái** | Dùng từ ngữ khẳng định quá sớm. | **Chuẩn hóa trạng thái**: Chỉ dùng `STATIC CHECKED`, `DRAFTED`. | `VERIFIED STANDARD` |

---

## 4. DANH SÁCH BỘ SCRIPT KỸ THUẬT ĐI KÈM TRONG GÓI 15.7

1. `01_verify_table_owner.sql`: Xác thực Table Owner thực tế và Superuser trong PostgreSQL 16.
2. `02_safe_uuid_array.sql`: Hàm ép kiểu UUID Fail-Closed (All-or-Nothing, hỗ trợ UUID v7).
3. `03_all_18_tables_rls_policies.sql`: Dọn dẹp policy cũ, phân quyền GRANT 2 lớp và thiết lập RLS 18 bảng.
4. `04_multi_phase_migration_and_quarantine.sql`: Advisory Lock, Batched UPDATE, kiểm toán `IS DISTINCT FROM` và rollback kiểm tra 3 bảng.
5. `05_connection_pool_isolation_test.ts`: Bộ test Jest kiểm tra tái sử dụng connection vật lý, chống rò rỉ context và dọn dẹp bắt buộc.
6. `06_database_verified_security_context.sql`: Cơ chế xác lập và thẩm định security context đáng tin cậy phía database (Anti-Spoofing).

---

## 5. ĐIỂM DỪNG BẮT BUỘC & ĐỀ NGHỊ ĐÁNH GIÁ ĐỘC LẬP

Tuân thủ nghiêm ngặt chỉ đạo của Chủ đầu tư:
- Toàn bộ công việc kỹ thuật dừng lại tại phiên bản **BS-V2-ARCH-15.7**.
- Không tự động chuyển sang Giai đoạn 3.
- Không tạo database Production, không lập trình backend ứng dụng.

**Kính trình Chủ đầu tư và ChatGPT cùng kiểm tra, đánh giá độc lập toàn bộ mã nguồn và hồ sơ trong gói BS-V2-ARCH-15.7.**

# BESTSELL V2 ARCHITECTURE – TÀI LIỆU SỐ 24
# BÁO CÁO TỔNG KẾT VÀ BÀN GIAO HIỆU CHỈNH KỸ THUẬT CUỐI CÙNG (BS-V2-ARCH-15.8)
## Final Architecture Corrections & PostgreSQL 16 Test Readiness
**Phiên bản:** 15.8 – Definitive Technical Corrections & Test Readiness  
**Mã tài liệu:** BS-V2-ARCH-24  
**Trạng thái kiểm thử:** STATIC CHECKED / DRAFTED (Sẵn sàng kiểm thử trên PostgreSQL 16)  
**Ngày phát hành:** 12/11/2026  

---

## 1. MỤC TIÊU VÀ BỐI CẢNH THỰC HIỆN

Tài liệu này tổng hợp toàn bộ các nội dung hiệu chỉnh kỹ thuật theo **Lệnh kỹ thuật cuối BS-V2-ARCH-15.8**, tiếp thu các ý kiến rà soát độc lập từ Chủ đầu tư và ChatGPT đối với phiên bản 15.7.

### Nguyên tắc bất biến tuân thủ:
1. **Đóng băng Database Schema (Frozen Schema):** Không thêm bảng nghiệp vụ, không xóa bảng, không đổi tên bảng/cột, giữ nguyên mô hình 1 Tenant – N Websites (18 bảng Core + 14 bảng Global Catalog).
2. **Không can thiệp môi trường vận hành:** Tuyệt đối không can thiệp BestSell V1, không tạo cơ sở dữ liệu Production hoặc triển khai backend ứng dụng.
3. **Minh bạch trạng thái kiểm thử (Testing Transparency):** Không tự tuyên bố "TEST PASSED" hay "Đã xác thực bảo mật" khi các kịch bản chưa được thực thi trên máy chủ PostgreSQL 16 thực tế. Mọi tài liệu và script được dán nhãn chuẩn hóa `STATIC CHECKED` hoặc `DRAFTED`.
4. **Bảo tồn lịch sử bàn giao:** Toàn bộ các gói bàn giao lịch sử từ 15.0 đến 15.7 được lưu trữ nguyên vẹn trong thư mục `v2/deliveries/`.

---

## 2. TỔNG HỢP CÁC HIỆU CHỈNH KỸ THUẬT THEO BA NHÓM

### 2.1. Nhóm A: Hiệu chỉnh SQL Scripts & Thủ tục Migration

#### A.1. Cơ chế xác thực Table Owner và DDL Authorization trong PostgreSQL 16 (`01_verify_table_owner.sql`)
- **Phân tích kỹ thuật PostgreSQL 16:** Khi thực thi các câu lệnh DDL (`ALTER TABLE`, `DROP POLICY`, `CREATE POLICY`), hệ thống PostgreSQL kiểm tra quyền trên `current_user` (role thực thi tích cực trong phiên), **không** dựa vào `session_user`. Nếu `session_user` là member của owner role nhưng chưa chạy lệnh `SET ROLE owner_role`, thì `current_user` vẫn là role thành viên -> Lệnh DDL sẽ bị từ chối (`ERROR: must be owner of table`).
- **Hiệu chỉnh trong hàm `verify_caller_is_table_owner(p_table)`:**
  - Kiểm tra trực tiếp `current_user = v_table_owner` hoặc `current_user` là Superuser (`rolsuper = TRUE`).
  - Tách riêng hàm phụ trợ `verify_caller_can_assume_table_owner(p_table)` để kiểm tra xem `session_user` có quyền thành viên hoặc quyền `SET ROLE` sang Table Owner hay không.
- **Sửa lỗi bắt ngoại lệ trong bộ kiểm thử (Test Script Catch-Block Bug):**
  - Sửa khối `EXCEPTION` trong kịch bản kiểm thử: Trước đây khối `EXCEPTION WHEN OTHERS` bắt cả lỗi do chính test case ném ra (`RAISE EXCEPTION 'TEST FAILED'`), dẫn đến việc test thất bại nhưng vẫn in thông báo `PASS`.
  - Phiên bản 15.8 cấu trúc lại: Kiểm tra điều kiện ngoại lệ mong đợi (`SQLERRM LIKE '%không tồn tại%'`), nếu không khớp sẽ ném `RAISE EXCEPTION 'ASSERTION FAILED: Kỳ vọng lỗi bảng không tồn tại nhưng nhận được: %', SQLERRM`.

#### A.2. Xóa bỏ Exception Handler bọc Commit trong Stored Procedure (`04_multi_phase_migration_and_quarantine.sql`)
- **Khắc phục lỗi PostgreSQL 2D000 (`invalid_transaction_termination`):**
  - Trong PostgreSQL 16, một Stored Procedure **không thể** thực hiện lệnh `COMMIT` hoặc `ROLLBACK` nếu nó nằm bên trong một khối có bẫy lỗi `BEGIN ... EXCEPTION`.
  - Hiệu chỉnh: Loại bỏ hoàn toàn khối `EXCEPTION WHEN OTHERS` ở cấp độ thủ tục bọc vòng lặp commit. Việc quản lý lỗi và giải phóng Transaction Advisory Lock (`pg_try_advisory_lock`) được thực hiện tường minh ở đầu và cuối thủ tục. Thủ tục được thiết kế để chạy ở chế độ `AUTOCOMMIT`.

#### A.3. Bổ sung Composite Unique Constraints trên các bảng cha
- **Yêu cầu quan hệ PostgreSQL:** Để tạo các khóa ngoại phức hợp (Composite Foreign Keys) từ các bảng con (`order_items`, `product_variants`) trỏ về `(id, tenant_id)`, PostgreSQL bắt buộc bảng cha phải có ràng buộc `UNIQUE` hoặc `PRIMARY KEY` trên cặp cột đó.
- **Hiệu chỉnh trong Migration Phase 2:**
  - `ALTER TABLE websites ADD CONSTRAINT uq_websites_id_tenant UNIQUE (id, tenant_id);`
  - `ALTER TABLE orders ADD CONSTRAINT uq_orders_id_tenant UNIQUE (id, tenant_id);`
  - `ALTER TABLE products ADD CONSTRAINT uq_products_id_tenant UNIQUE (id, tenant_id);`
  - Sau đó mới thiết lập các Composite FKs:
    - `order_items(website_id, tenant_id) REFERENCES websites(id, tenant_id)`
    - `order_items(order_id, tenant_id) REFERENCES orders(id, tenant_id)`
    - `product_variants(website_id, tenant_id) REFERENCES websites(id, tenant_id)`
    - `product_variants(product_id, tenant_id) REFERENCES products(id, tenant_id)`

#### A.4. Chuẩn hóa vòng lặp Backfill theo đợt (Batched Backfill Loop)
- **Cơ chế:** Chia nhỏ việc cập nhật dữ liệu lịch sử thành từng lô (`LIMIT 5000`) và thực thi `COMMIT;` sau mỗi lô để giải phóng Table Lock và tài nguyên WAL.
- **Điều kiện thoát an toàn (Exit Condition):**
  - Trước khi chạy backfill, các bản ghi mồ côi (không thể xác định `website_id` từ bảng cha) được cách ly vào bảng `migration_quarantine_records`.
  - Câu truy vấn backfill bổ sung điều kiện `AND o.website_id IS NOT NULL` để đảm bảo vòng lặp chỉ xử lý các dòng có thể cập nhật được, loại trừ hoàn toàn nguy cơ lặp vô tận (infinite loop).

#### A.5. Hoàn thiện kiểm tra an toàn Rollback (Rollback Safety Check)
- **Mở rộng phạm vi đối soát:** Script rollback không chỉ kiểm tra các bản ghi được tạo mới (`created_at > v_completed_at` hoặc `ordered_at > v_completed_at`) mà còn đối soát cả các bản ghi bị thay đổi (`updated_at > v_completed_at`) trên cả 3 bảng: `orders`, `order_items`, và `product_variants`.

---

### 2.2. Nhóm B: Hiệu chỉnh An ninh, RLS, RBAC và Phân quyền GRANT

#### B.1. Chuẩn hóa phân quyền GRANT có mục tiêu (Targeted Object-Level Grants)
- **Loại bỏ Revoke diện rộng gây lỗi hệ thống:** Không sử dụng lệnh `REVOKE ALL ON ALL TABLES IN SCHEMA public` vì sẽ vô tình tước quyền đọc trên các bảng dùng chung.
- **Cấp quyền SELECT tường minh cho 7 bảng Public Global Catalog:**
  - Bảng danh mục công khai: `templates`, `template_pages`, `block_categories`, `section_blocks`, `modules`, `design_styles`, `subscription_plans`.
  - Cấp quyền: `GRANT SELECT ON public.templates, public.template_pages, ... TO bestsell_app;`
- **Bảo vệ các bảng nhạy cảm của hệ thống:**
  - Các bảng quản trị nền tảng: `tenants`, `accounts`, `tenant_subscriptions`, `billing_invoices`, `payment_transactions`, `audit_logs`, `system_settings` được bảo vệ chặt chẽ bằng chính sách RLS và kiểm soát quyền SELECT/UPDATE tối thiểu.

#### B.2. Cơ chế phòng thủ 2 lớp chống xóa dữ liệu vật lý (Two-Layer Delete Prevention)
- **Lớp 1 (Database RBAC / Privilege Layer):** Thu hồi trực tiếp quyền xóa vật lý đối với tài khoản ứng dụng:
  - `REVOKE DELETE ON public.orders, public.order_items, public.customers FROM bestsell_app;`
  - Đảm bảo ngay cả khi có sơ hở tại tầng RLS hoặc lỗi code ứng dụng, câu lệnh `DELETE` vẫn bị cơ sở dữ liệu từ chối với mã lỗi `42501 (insufficient_privilege)`.
- **Lớp 2 (Row-Level Security / RLS Fail-Closed Layer):** Trên 3 bảng `orders`, `order_items`, `customers`, hệ thống **không tạo bất kỳ chính sách PERMISSIVE FOR DELETE** nào cho role `bestsell_app`.
  - Theo nguyên lý của PostgreSQL RLS: Khi RLS được kích hoạt, một thao tác chỉ được phép thực thi nếu có ít nhất một chính sách PERMISSIVE cho phép thao tác đó. Việc không có policy permissive delete khiến mọi lệnh delete từ `bestsell_app` đều rơi vào trạng thái Fail-Closed.

#### B.3. Thiết lập Security Context an toàn trong Cơ sở dữ liệu (`06_database_verified_security_context.sql`)
- **Chống làm giả tham số phiên (GUC Spoofing Defense):**
  - Thủ tục `set_database_verified_security_context` chạy dưới quyền `SECURITY DEFINER` và thiết lập cố định đường dẫn tìm kiếm: `SET search_path = public, pg_temp;` để ngăn chặn tấn công Search Path Hijacking.
  - Thủ tục tự động truy vấn bảng `tenant_users` và `tenants` để xác định vai trò của người dùng trong Tenant và tính toán cờ `is_tenant_owner` (`owner_account_id = user.account_id`).
  - Ứng dụng client **không thể** tự gán biến `app.current_is_owner = 'true'`.

---

### 2.3. Nhóm C: Đặc tả Ràng buộc Toàn vẹn Dữ liệu (Tham chiếu Tài liệu 23)

Toàn bộ hệ thống 22 ràng buộc toàn vẹn cơ sở dữ liệu đã được chi tiết hóa trong **Tài liệu 23** (`23_database_constraints_specification_v15_8.md`), bao gồm:
1. **6 Natural Business Constraints (BR-TEN-001 đến BR-SEC-001):** Định hình mô hình 1 Tenant - N Websites, cách ly tuyệt đối dữ liệu.
2. **8 Value Constraints (VC-PLAN-001 đến VC-DOMAIN-001):** CHECK Constraints trên các cột trạng thái, giá tiền không âm, số lượng dương, định dạng tên miền.
3. **8 Integrity Constraints (IC-PK-001 đến IC-DEL-RESTRICT):** Khóa chính UUID v7, Composite Unique Constraints, Composite Foreign Keys, NOT NULL constraints, và `ON DELETE RESTRICT` để chống xóa lan truyền ngoài kiểm soát.

---

## 3. TRẠNG THÁI KIỂM THỬ VÀ TÍNH SẴN SÀNG TRÊN POSTGRESQL 16

### 3.1. Phân loại 6 Trạng thái Kiểm thử Chuẩn hóa
Để đảm bảo tính trung thực kỹ thuật và minh bạch tuyệt đối với Chủ đầu tư:
- `NOT STARTED`: Kịch bản chưa được soạn thảo.
- `DRAFTED`: Kịch bản kiểm thử đã được thiết kế và viết mã, nhưng chưa được chạy thử hoặc kiểm tra cú pháp.
- `STATIC CHECKED`: Kịch bản đã được rà soát cú pháp tĩnh (Static Syntax & Semantic Analysis) đối chiếu với tài liệu đặc tả chuẩn PostgreSQL 16.2.
- `EXECUTED`: Kịch bản đã được chạy trên máy chủ PostgreSQL 16 nhưng đang ghi nhận kết quả.
- `TEST PASSED`: Kịch bản đã chạy thực tế trên máy chủ PostgreSQL 16 và vượt qua 100% các điều kiện kiểm thử.
- `VERIFIED`: Đã được kiểm toán độc lập và ký biên bản xác nhận kết quả kiểm thử.

### 3.2. Bảng Công bố Trạng thái Hiện tại của Hệ thống Tài liệu & Scripts 15.8

| STT | Tên Thành phần / Script | Trạng thái Công bố | Môi trường Thực thi Hiện tại |
|:---:|:---|:---:|:---|
| 1 | `01_verify_table_owner.sql` | **STATIC CHECKED** | Đã kiểm tra cú pháp theo chuẩn PostgreSQL 16 DDL; chưa chạy trên máy chủ live. |
| 2 | `02_safe_uuid_array.sql` | **STATIC CHECKED** | Đã kiểm tra logic Regex UUID v1-v7 và hàm fail-closed. |
| 3 | `03_all_18_tables_rls_policies.sql` | **STATIC CHECKED** | Đã kiểm tra tính nhất quán USING / WITH CHECK và 18 bảng. |
| 4 | `04_multi_phase_migration_and_quarantine.sql` | **STATIC CHECKED** | Đã loại bỏ Exception bọc Commit; kiểm tra cú pháp lệnh DDL. |
| 5 | `05_connection_pool_isolation_test.ts` | **DRAFTED** | Thiết kế bộ 10 test case TypeScript/pg; chưa kết nối database thật. |
| 6 | `06_database_verified_security_context.sql` | **STATIC CHECKED** | Đã kiểm tra logic SECURITY DEFINER và search_path. |
| 7 | Bộ 22 Ràng buộc Toàn vẹn (Tài liệu 23) | **STATIC CHECKED** | Đã chuẩn hóa cú pháp SQL Constraints trong schema design. |

> [!IMPORTANT]
> **Cam kết kỹ thuật:** BestSell V2 cam kết **KHÔNG** tuyên bố hệ thống đã "TEST PASSED" khi chưa có máy chủ PostgreSQL 16 thực tế thực thi các scripts này. Việc thực thi thực tế sẽ được tiến hành ngay khi môi trường staging được thiết lập ở Giai đoạn 3.

---

## 4. MA TRẬN SO SÁNH ĐỐI SOÁT PHIÊN BẢN (15.7 -> 15.8)

| Hạng mục Đối soát | Phiên bản 15.7 | Phiên bản 15.8 (Hiện tại) | Đánh giá & Cải tiến |
|:---|:---|:---|:---|
| **Kiểm tra Table Owner** | Sử dụng `session_user` trong hàm kiểm tra; test bắt ngoại lệ lỗi sai. | Dùng `current_user` (Active DDL user), kiểm tra `rolsuper = TRUE`, tách riêng hàm kiểm tra role membership, sửa test catch-block. | Khắc phục triệt để lỗi logic PostgreSQL 16 DDL authorization. |
| **Commit trong Procedure** | Chứa khối `EXCEPTION` bọc quanh vòng lặp `COMMIT;`. | Loại bỏ khối `EXCEPTION` cấp procedure, chạy chế độ AUTOCOMMIT, quản lý advisory lock an toàn. | Loại trừ hoàn toàn lỗi PostgreSQL `2D000`. |
| **Composite FK Target** | Chưa có ràng buộc Unique trên cặp `(id, tenant_id)` ở bảng cha. | Thêm `uq_websites_id_tenant`, `uq_orders_id_tenant`, `uq_products_id_tenant` trước khi tạo FK. | Đảm bảo tính hợp lệ 100% của cú pháp PostgreSQL Foreign Key. |
| **Phân quyền GRANT** | Dùng `REVOKE ALL ON ALL TABLES`, cấp lại quyền bằng danh sách chưa đầy đủ. | Phân quyền GRANT có mục tiêu (Object-Level), cấp tường minh `SELECT` trên 7 Public Global Catalogs. | Ứng dụng đọc được catalog dùng chung mà không bị lỗi Permission Denied. |
| **Chống xóa Dữ liệu** | Dựa thuần túy vào RLS policy. | Phòng thủ 2 lớp: `REVOKE DELETE` ở tầng RBAC + Không có permissive delete policy ở tầng RLS. | Đảm bảo dữ liệu đơn hàng và khách hàng không thể bị xóa vật lý. |
| **Đặc tả Ràng buộc Dữ liệu** | Nằm rải rác trong Data Dictionary và ERD. | Tập trung hóa trong **Tài liệu 23** với cấu trúc BR, VC, IC có mã định danh và test case rõ ràng. | Chuẩn hóa tài liệu phục vụ kiểm thử và nghiệm thu. |
| **Tính trung thực Kiểm thử** | Từng dùng cụm từ dễ gây hiểu nhầm về trạng thái PASS. | Chuẩn hóa 6 cấp độ trạng thái; công bố rõ ràng `STATIC CHECKED` và `DRAFTED`. | Minh bạch kỹ thuật tuyệt đối với Chủ đầu tư và ChatGPT. |

---

## 5. KẾ HOẠCH BÀN GIAO VÀ HÀNH ĐỘNG TIẾP THEO

1. **Đóng gói Hồ sơ Kỹ thuật 15.8:**
   - Bộ 25 tài liệu kiến trúc từ `00` đến `24` trong thư mục `documents/`.
   - Bộ 6 file scripts kỹ thuật từ `01` đến `06` trong thư mục `scripts/`.
   - File hướng dẫn tích hợp và kiểm thử `README_SECURITY_SIGNOFF_V15_8.md`.
   - File nén lưu trữ: `v2/deliveries/BestSell_V2_Security_Signoff_v15_8_Package.zip`.
2. **Dừng phiên làm việc và Báo cáo nghiệm thu:**
   - Trình nộp hồ sơ BS-V2-ARCH-15.8 cho Chủ đầu tư và ChatGPT để tiến hành đánh giá độc lập cuối cùng.
   - Chờ chỉ đạo chính thức trước khi khởi động Giai đoạn 3 (Thiết lập Staging & Thực thi Kiểm thử trên PostgreSQL 16 thực tế).

---
**Đại diện Ban Kỹ thuật BestSell V2 SaaS**  
*Trưởng Ban Kiến trúc & An ninh Thông tin*  
*Chữ ký: BS-ARCH-SIGN-15.8-DEFINITIVE*

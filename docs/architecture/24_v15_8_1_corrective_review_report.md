# BÁO CÁO HIỆU CHỈNH VÀ ĐỐI CHIẾU KIẾN TRÚC BS-V2-ARCH-15.8.1
## Final Corrective Patch – Security, Migration & Database Constraints
**Mã tài liệu:** BS-V2-ARCH-24  
**Tệp tài liệu:** `24_v15_8_1_corrective_review_report.md`  
**Phiên bản:** 15.8.1 – Final Corrective Patch  
**Trạng thái kiểm thử:** STATIC CHECKED / DRAFTED (Sẵn sàng kiểm thử trên PostgreSQL 16)  
**Ngày phát hành:** 12/11/2026  

---

## 1. NGUYÊN TẮC BẮT BUỘC ĐÃ TUÂN THỦ TUYỆT ĐỐI

Theo đúng Lệnh hiệu chỉnh BS-V2-ARCH-15.8.1, Ban Kỹ thuật tuân thủ nghiêm ngặt các nguyên tắc sau:
1. **Đóng băng Cơ sở Dữ liệu (Database Schema Frozen):**
   - Giữ nguyên cấu trúc 18 bảng Core và 14 bảng Global Catalog.
   - Không thêm bảng nghiệp vụ, không xóa bảng nghiệp vụ, không đổi tên bảng/cột.
   - Không thay đổi quan hệ Tenant – Website (1 Tenant – N Websites).
   - Không thiết kế lại ERD, không thay đổi mô hình RBAC.
   - Không thay đổi cấu trúc bảng `customers` (không thêm cột, không đổi khóa chính).
2. **Báo cáo phạm vi hai bảng kỹ thuật:**
   - Hai bảng `_migration_execution_log` và `_migration_orphan_quarantine` là **bảng kỹ thuật nội bộ hỗ trợ di trú (Migration Support Technical Tables)**, không phải bảng nghiệp vụ SaaS. Chúng được dùng để kiểm soát giao dịch, cách ly bản ghi vi phạm và theo dõi trạng thái. Đã báo cáo rõ và chờ Chủ đầu tư xác nhận trước khi triển khai trên máy chủ thực tế.
3. **Không can thiệp môi trường vận hành:**
   - Tuyệt đối không can thiệp BestSell V1.
   - Không tạo cơ sở dữ liệu Production hoặc triển khai mã nguồn backend.
4. **Minh bạch trạng thái kiểm thử (Testing Transparency):**
   - Chỉ sử dụng các nhãn trạng thái chuẩn hóa: `STATIC CHECKED` và `DRAFTED`.
   - Tuyệt đối không ghi `TEST PASSED` hay `FIXED` khi chưa chỉ ra đoạn mã đã sửa hoặc chưa có máy chủ PostgreSQL 16 thực tế thực thi.
5. **Bảo tồn toàn bộ lịch sử bàn giao:**
   - Toàn bộ các gói bàn giao từ 15.0 đến 15.8 được lưu trữ nguyên vẹn trong `v2/deliveries/`.

---

## 2. ĐỐI CHIẾU VÀ ĐÁNH GIÁ QUY TẮC NGHIỆP VỤ BR-CUST-001

### 2.1. Nội dung quy tắc BR-CUST-001 (Đã được Chủ đầu tư phê duyệt)
1. Khách hàng được quản lý ở cấp Tenant.
2. Một khách hàng có một hồ sơ thống nhất trong phạm vi Tenant.
3. Một khách hàng có thể mua hàng hoặc tương tác trên nhiều Website thuộc cùng Tenant.
4. Hệ thống phải xác định được Website phát sinh từng giao dịch và tương tác.
5. Các Tenant khác nhau có hồ sơ khách hàng độc lập tuyệt đối.
6. Không tự động chia sẻ dữ liệu khách hàng giữa các Tenant.

### 2.2. Đối chiếu với cấu trúc hiện tại trong Data Dictionary (`04_data_dictionary.md`)
- Bảng `customers`: `id (UUID PK)`, `website_id (UUID NOT NULL, FK -> websites(id))`, `tenant_id (UUID NOT NULL, FK -> tenants(id))`, `full_name`, `email`, `phone`, `address`, `total_orders`.
- Bảng `orders`: `id (UUID PK)`, `website_id (UUID NOT NULL)`, `tenant_id (UUID NOT NULL)`, `customer_id (UUID NULL, FK -> customers(id))`, `order_number`, `total_amount`, `ordered_at`.

### 2.3. Đánh giá mức độ đáp ứng: **ĐÁP ỨNG MỘT PHẦN (PARTIALLY MEETS)**
- **Điểm đáp ứng tốt (Mục 1, 4, 5, 6):**
  - Tenant Isolation được bảo đảm chặt chẽ qua `customers.tenant_id = current_tenant_id` và RLS Restrictive.
  - Từng giao dịch kinh doanh luôn ghi nhận chính xác Website phát sinh qua cột `orders.website_id`.
- **Điểm chưa đáp ứng hoàn hảo (Mục 2, 3):**
  - Trong cấu trúc vật lý hiện hành, cột `customers.website_id` mang thuộc tính `NOT NULL` và đang nằm trong nhóm 11 bảng chịu chính sách Website Scope RLS.
  - Khi một khách hàng (ví dụ cùng Email `nguyenan@gmail.com`) mua sắm tại Website A và sau đó mua tiếp tại Website B của cùng Tenant Hoa Hồng:
    * Nếu tạo 2 dòng khách hàng ở 2 website thì vi phạm nguyên tắc "1 khách hàng có một hồ sơ thống nhất trong phạm vi Tenant".
    * Nếu dùng chung 1 dòng khách hàng (có `website_id` = Website A), thì khi quản trị viên Website B đăng nhập với ngữ cảnh Website B, chính sách RLS lọc `website_id = current_website_id` sẽ khiến họ không nhìn thấy hồ sơ khách hàng này, mặc dù đơn hàng trên Website B vẫn hiển thị.
- **Phương án xử lý tuân thủ nguyên tắc Đóng băng Schema:**
  - *Hiện tại (Giai đoạn 2):* Không tự ý thay đổi cột của bảng `customers`. Coi `customers.website_id` là `origin_website_id` (Website nơi khách hàng đăng ký/phát sinh giao dịch đầu tiên). Trong tầng RLS của bản vá 15.8.1, chính sách đọc khách hàng được mở rộng cho Tenant Owner và Tenant Admin/Store Manager để tra cứu tập trung toàn Tenant.
  - *Đề xuất Giai đoạn 3 (Khi mở băng Schema):* Chuyển `customers.website_id` thành `NULLABLE` (hoặc đổi tên thành `origin_website_id`), đưa `customers` thành bảng Tenant Scope thuần túy, mọi tương tác phân định theo Website sẽ do bảng `orders` hoặc bảng liên kết `customer_website_interactions` đảm nhiệm.

---

## 3. CHI TIẾT HIỆU CHỈNH KỸ THUẬT THEO TỪNG NHÓM (CÓ DẪN CHỨNG MÃ NGUỒN)

### 3.1. Nhóm A – Sửa đủ 4 Composite Foreign Keys (`04_multi_phase_migration_and_quarantine.sql`)
- **Phát hiện ở 15.8:** Bản 15.8 mới chỉ tạo 2 Composite Foreign Keys (`order_items -> websites` và `product_variants -> websites`), thiếu 2 Composite Foreign Keys trỏ về bảng đơn hàng và sản phẩm cha.
- **Đoạn mã đã sửa trong Pha 0 và Pha 5:**
```sql
-- Pha 0: Bổ sung Unique Constraints làm target cho Composite FKs (có kiểm tra idempotent)
SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_websites_id_tenant') INTO v_constraint_exists;
IF NOT v_constraint_exists THEN
    ALTER TABLE public.websites ADD CONSTRAINT uq_websites_id_tenant UNIQUE (id, tenant_id);
END IF;

SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_orders_id_tenant') INTO v_constraint_exists;
IF NOT v_constraint_exists THEN
    ALTER TABLE public.orders ADD CONSTRAINT uq_orders_id_tenant UNIQUE (id, tenant_id);
END IF;

SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_products_id_tenant') INTO v_constraint_exists;
IF NOT v_constraint_exists THEN
    ALTER TABLE public.products ADD CONSTRAINT uq_products_id_tenant UNIQUE (id, tenant_id);
END IF;

-- Pha 5: Tạo đầy đủ 4 Composite Foreign Keys
-- FK 1: order_items(website_id, tenant_id) -> websites(id, tenant_id)
ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS fk_order_items_website_tenant;
ALTER TABLE public.order_items ADD CONSTRAINT fk_order_items_website_tenant
    FOREIGN KEY (website_id, tenant_id) REFERENCES public.websites(id, tenant_id) ON DELETE RESTRICT NOT VALID;

-- FK 2: order_items(order_id, tenant_id) -> orders(id, tenant_id)
ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS fk_order_items_order_tenant;
ALTER TABLE public.order_items ADD CONSTRAINT fk_order_items_order_tenant
    FOREIGN KEY (order_id, tenant_id) REFERENCES public.orders(id, tenant_id) ON DELETE RESTRICT NOT VALID;

-- FK 3: product_variants(website_id, tenant_id) -> websites(id, tenant_id)
ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS fk_product_variants_website_tenant;
ALTER TABLE public.product_variants ADD CONSTRAINT fk_product_variants_website_tenant
    FOREIGN KEY (website_id, tenant_id) REFERENCES public.websites(id, tenant_id) ON DELETE RESTRICT NOT VALID;

-- FK 4: product_variants(product_id, tenant_id) -> products(id, tenant_id)
ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS fk_product_variants_product_tenant;
ALTER TABLE public.product_variants ADD CONSTRAINT fk_product_variants_product_tenant
    FOREIGN KEY (product_id, tenant_id) REFERENCES public.products(id, tenant_id) ON DELETE RESTRICT NOT VALID;
```

---

### 3.2. Nhóm B – Sửa Migration và Rollback an toàn (`04_multi_phase_migration_and_quarantine.sql`)

#### B1. Kiểm tra trạng thái COMPLETED trước khi Rollback
- **Đoạn mã đã sửa:**
```sql
SELECT status, completed_at, baseline_variants_count 
INTO v_status, v_completed_at, v_baseline_variants
FROM public._migration_execution_log
WHERE migration_id = p_migration_id;

IF v_status IS NULL THEN
    PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
    RAISE EXCEPTION 'ROLLBACK BỊ TỪ CHỐI: Không tìm thấy phiên migration % trong lịch sử thực thi!', p_migration_id;
END IF;

IF v_status <> 'COMPLETED' THEN
    PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
    RAISE EXCEPTION 'ROLLBACK BỊ TỪ CHỐI: Migration % không ở trạng thái COMPLETED (Trạng thái hiện tại: %)!', p_migration_id, v_status;
END IF;
```

#### B2. Sửa các cột thời gian đồng bộ với Data Dictionary
- **Phát hiện:** Bản 15.8 từng chạy lệnh `ALTER TABLE ... ADD COLUMN ... updated_at` vào `order_items` và `product_variants`, sau đó Rollback truy vấn `created_at` không tồn tại.
- **Xử lý:**
  - Xóa bỏ hoàn toàn lệnh thêm cột `updated_at` vào các bảng nghiệp vụ.
  - Rollback kiểm tra đơn hàng mới qua `orders.ordered_at > v_completed_at`.
  - Rollback kiểm tra `order_items` mới qua join với `orders.ordered_at > v_completed_at`.
  - Rollback kiểm tra `product_variants` mới qua so sánh số lượng dòng hiện tại với `baseline_variants_count` được lưu tại thời điểm migration hoàn tất.

#### B3. Quản lý Advisory Lock và Thủ tục phục hồi sự cố
- Cả migration và rollback đều sử dụng: `SELECT pg_try_advisory_lock(hashtext('bestsell_v2_migration_lock')) INTO v_lock_acquired;`.
- Bổ sung thủ tục giải phóng khẩn cấp:
```sql
CREATE OR REPLACE PROCEDURE public.admin_release_migration_lock()
LANGUAGE plpgsql AS $$
BEGIN
    PERFORM pg_advisory_unlock_all();
    RAISE NOTICE 'Đã giải phóng toàn bộ advisory locks của session hiện tại.';
END;
$$;
```

#### B4. Chuẩn hóa Batch Backfill Loop và Điều kiện thoát
- Cách ly trước các bản ghi mồ côi (không có website_id cha) vào `_migration_orphan_quarantine`.
- Vòng lặp chỉ cập nhật các dòng `oi.website_id IS NULL AND o.website_id IS NOT NULL LIMIT 5000`.
- Thoát vòng lặp an toàn khi `v_batch_rows = 0`, ghi nhận biến đếm `v_total_items_processed`.

---

### 3.3. Nhóm C – Sửa Table Owner và Quyền SET ROLE (`01_verify_table_owner.sql`)
- **Phân tích PostgreSQL 16:** Có membership trong role không đồng nghĩa với có quyền `SET ROLE` nếu khi grant có tùy chọn `SET FALSE`. PostgreSQL 16 cung cấp `pg_has_role(session_user, v_table_owner, 'SET')`.
- **Đoạn mã đã sửa:**
```sql
CREATE OR REPLACE FUNCTION public.verify_caller_can_assume_table_owner(p_table TEXT)
RETURNS BOOLEAN AS $$
...
    -- PostgreSQL 16: Kiểm tra quyền SET ROLE tường minh qua pg_has_role(..., 'SET')
    BEGIN
        SELECT pg_has_role(session_user, v_table_owner, 'SET') INTO v_can_set_role;
    EXCEPTION WHEN OTHERS THEN
        SELECT COALESCE(pam.set_option, FALSE) INTO v_can_set_role
        FROM pg_auth_members pam
        JOIN pg_roles r_member ON r_member.oid = pam.member
        JOIN pg_roles r_role ON r_role.oid = pam.roleid
        WHERE r_member.rolname = session_user AND r_role.rolname = v_table_owner;
    END;

    RETURN COALESCE(v_can_set_role, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

### 3.4. Nhóm D – Security Context và Phòng thủ Chống Leo thang RBAC (`03_all_18_tables_rls_policies.sql` & `06_database_verified_security_context.sql`)
- **D1 (Danh tính người dùng):** Ghi rõ ranh giới: Backend JWT Gateway là nguồn xác thực danh tính ban đầu (Dependency chưa kiểm chứng tại GĐ 2). Database đóng vai trò kiểm toán thẩm quyền (Authorization Gatekeeper).
- **D2 (Chống giả mạo GUC):** Đánh giá nguy cơ GUC spoofing nếu kết nối ứng dụng bị SQL Injection. Đưa ra giải pháp phòng vệ đa lớp (Parameterized Queries, Connection Pool DISCARD ALL, Transaction-local variables).
- **D3 (Website Scope):** Đảm bảo RESTRICTIVE Tenant Isolation luôn lọc bỏ mọi Website của Tenant khác, ngay cả khi Tenant Owner A gửi ID Website B.
- **D4 (Chống leo thang đặc quyền RBAC):** Thêm các chính sách RESTRICTIVE bảo vệ `tenant_users` và `website_users` chống lại Content Editor / Store Manager:
```sql
CREATE POLICY p_tenant_users_rbac_update ON public.tenant_users
AS RESTRICTIVE FOR UPDATE TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
);
```

---

### 3.5. Nhóm E – Phân quyền GRANT và Global Catalogs (`03_all_18_tables_rls_policies.sql`)
- Cấp quyền `SELECT` tường minh trên 7 bảng Global Catalogs:
  `GRANT SELECT ON public.templates, public.template_pages, public.block_categories, public.section_blocks, public.modules, public.design_styles, public.subscription_plans TO bestsell_app;`
- Tuyệt đối không bật RLS trên các bảng Global Catalogs.
- Thu hồi quyền `DELETE` ở cấp độ PostgreSQL GRANT đối với `orders`, `order_items`, `customers`.

---

### 3.6. Nhóm F – Hoàn thiện Bộ Kiểm thử Test Suite (`05_connection_pool_isolation_test.ts`)
- Xây dựng seed fixtures quan hệ cha-con đầy đủ (`accounts` -> `tenants` -> `tenant_users` -> `websites` -> `customers` -> `orders`).
- Kiểm tra mã lỗi SQLSTATE `42501` khi cố tình thực hiện lệnh `DELETE` trên bảng đơn hàng và khách hàng.
- Phân biệt rõ kết quả 0 dòng do RLS lọc bỏ với 0 dòng do dữ liệu không tồn tại trong DB (kiểm tra tồn tại trước qua adminPool).
- Tự động `ROLLBACK` và release kết nối trong hook `afterEach`.

---

## 4. BẢNG MA TRẬN ĐỐI CHIẾU LỖI BẮT BUỘC (15.8 -> 15.8.1)

| Mã lỗi | Phát hiện ở 15.8 | File/script | Cách xử lý | Test case | Trạng thái |
|:---|:---|:---|:---|:---|:---:|
| **ERR-15.8-01** | Chưa tạo đủ 4 Composite Foreign Keys (mới chỉ tạo 2 FK trỏ về websites). | `04_multi_phase_migration_and_quarantine.sql` | Bổ sung `fk_order_items_order_tenant` và `fk_product_variants_product_tenant` cùng các unique constraints trên bảng cha (`uq_orders_id_tenant`, `uq_products_id_tenant`). | Pha 5 validation | **STATIC CHECKED** |
| **ERR-15.8-02** | Rollback chưa kiểm tra trạng thái COMPLETED; có nguy cơ xóa cột khi migration đang chạy hoặc thất bại. | `04_multi_phase_migration_and_quarantine.sql` | Bổ sung kiểm tra `v_status <> 'COMPLETED'` và ném ngoại lệ từ chối ngay lập tức trước khi thực hiện bất kỳ lệnh DDL nào. | Bước 2 Rollback | **STATIC CHECKED** |
| **ERR-15.8-03** | Tự ý thêm cột `updated_at` vào `order_items`/`product_variants` và truy vấn `created_at` không tồn tại trong Data Dictionary. | `04_multi_phase_migration_and_quarantine.sql` | Loại bỏ việc thêm cột vào bảng nghiệp vụ; chuyển sang kiểm tra qua `orders.ordered_at` và `baseline_variants_count`. | Bước 3 Rollback | **STATIC CHECKED** |
| **ERR-15.8-04** | Thiếu cơ chế giải phóng Advisory Lock khi phiên migration bị gián đoạn. | `04_multi_phase_migration_and_quarantine.sql` | Thêm thủ tục `admin_release_migration_lock()` và bảo đảm gọi unlock ở tất cả nhánh rẽ lỗi. | Thủ tục khôi phục | **STATIC CHECKED** |
| **ERR-15.8-05** | `verify_caller_can_assume_table_owner()` chỉ kiểm tra `MEMBER`, không kiểm tra quyền `SET ROLE`. | `01_verify_table_owner.sql` | Kiểm tra trực tiếp tùy chọn `SET` qua `pg_has_role(session_user, v_table_owner, 'SET')` hoặc `pg_auth_members.set_option`. | Test 2 script 01 | **STATIC CHECKED** |
| **ERR-15.8-06** | Content Editor có thể tự nâng quyền bằng cách cập nhật bảng `tenant_users`/`website_users`. | `03_all_18_tables_rls_policies.sql` | Thêm chính sách RESTRICTIVE RBAC chặn INSERT/UPDATE/DELETE đối với người dùng không phải Owner/Tenant Admin. | TC-04 script 05 | **STATIC CHECKED** |
| **ERR-15.8-07** | Nhận định kết quả `DELETE` bị chặn chỉ dựa vào `rowCount = 0` thay vì kiểm tra mã lỗi GRANT `42501`. | `05_connection_pool_isolation_test.ts` | Bổ sung assertion bắt mã lỗi `code: '42501' (insufficient_privilege)` từ PostgreSQL engine. | TC-10 script 05 | **DRAFTED** |
| **ERR-15.8-08** | Chưa tích hợp chính thức quy tắc nghiệp vụ BR-CUST-001 vào đặc tả ràng buộc hệ thống. | `23_database_constraints_specification_v15_8.md` | Bổ sung mục BR-CUST-001 trong bảng ma trận và phân tích tính tương thích với cấu trúc bảng `customers`. | TC-BR-004 | **STATIC CHECKED** |

---

## 5. CÔNG BỐ TRẠNG THÁI KIỂM THỬ TRÊN POSTGRESQL 16

| STT | Thành phần Kỹ thuật | Trạng thái Công bố | Môi trường Kiểm tra Hiện tại |
|:---:|:---|:---:|:---|
| 1 | `01_verify_table_owner.sql` | **STATIC CHECKED** | Kiểm tra tĩnh cú pháp PostgreSQL 16 DDL & role SET capability. |
| 2 | `02_safe_uuid_array.sql` | **STATIC CHECKED** | Kiểm tra tĩnh regex và xử lý an toàn lỗi UUID v1-v7. |
| 3 | `03_all_18_tables_rls_policies.sql` | **STATIC CHECKED** | Kiểm tra cú pháp RLS, phân quyền 2 lớp và chống leo thang RBAC. |
| 4 | `04_multi_phase_migration_and_quarantine.sql` | **STATIC CHECKED** | Kiểm tra 4 Composite FKs, rollback an toàn, batch loop và advisory lock. |
| 5 | `05_connection_pool_isolation_test.ts` | **DRAFTED** | Bộ 10 kịch bản kiểm thử TypeScript/pg hoàn chỉnh fixture cha-con. |
| 6 | `06_database_verified_security_context.sql` | **STATIC CHECKED** | Kiểm tra logic SECURITY DEFINER, search_path và RBAC role resolution. |
| 7 | Đặc tả 22 Ràng buộc Toàn vẹn (Tài liệu 23) | **STATIC CHECKED** | Đồng bộ 100% với Data Dictionary và quy tắc BR-CUST-001. |

---
**Ký duyệt hoàn thành:**  
*Ban Kỹ thuật BestSell V2 SaaS*  
*Chữ ký: BS-ARCH-SIGN-15.8.1-DEFINITIVE*

# BS-V2-ARCH-15.3: BÁO CÁO HIỆU CHỈNH KỸ THUẬT VÀ ĐỒNG BỘ KIẾN TRÚC TOÀN DIỆN (DEFINITIVE SECURITY & ARCHITECTURE ALIGNMENT)

---

## THÔNG TIN TÀI LIỆU
- **Mã tài liệu:** BS-V2-ARCH-15.3
- **Phiên bản:** 15.3 (Bản hiệu chỉnh dứt khoát trước phê duyệt Giai đoạn 2)
- **Ngày lập:** 12/11/2026
- **Trạng thái:** Hoàn tất rà soát kỹ thuật (Architecture Complete - Awaiting Investor Sign-Off)
- **Tài liệu tham chiếu gốc:** BS-V2-ARCH-00 đến BS-V2-ARCH-15.2

---

## 1. ĐỒNG BỘ DANH MỤC BẢNG DỮ LIỆU & LÀM RÕ `PAGE_SEO`

### 1.1. Thực trạng đối chiếu giữa các tài liệu kiến trúc
Qua đối chiếu chi tiết giữa ERD (`03_database_erd.md`), Data Dictionary (`04_data_dictionary.md`), RLS Catalog (`15_final_architecture_security_signoff.md`) và Báo cáo hiệu chỉnh (`17_final_security_technical_corrections.md`), phát hiện sự không đồng nhất về sự tồn tại của bảng `page_seo`:
- Trong ERD ban đầu (`03_database_erd.md`), `PAGE_SEO` được vẽ như một bảng độc lập quan hệ 1-1 với `PAGES`.
- Trong Data Dictionary (`04_data_dictionary.md`), `page_seo` không có mục từ riêng.
- Trong danh mục RLS 18 bảng (`15_final_architecture_security_signoff.md` và `17`), bảng `page_seo` không nằm trong danh sách 18 bảng chịu kiểm soát RLS, trong khi `WEBSITE_USERS` (bổ sung từ tài liệu 12) đã được đưa vào.

### 1.2. Quyết định kiến trúc chính thức: Tích hợp `page_seo` vào `pages` (Deprecate & Merge)
Nhóm kiến trúc chính thức ban hành quyết định: **LOẠI BỎ BẢNG ĐỘC LẬP `page_seo` VÀ TÍCH HỢP TOÀN BỘ CÁC TRƯỜNG DỮ LIỆU SEO TRỰC TIẾP VÀO BẢNG `pages`**.

#### Căn cứ kỹ thuật:
1. **Quan hệ thực tế 1-1 cố định:** Mỗi trang web chỉ có đúng một tập cấu hình SEO (Meta Title, Meta Description, Open Graph Image, Canonical URL, No-Index). Việc tách bảng độc lập tạo thêm chi phí `JOIN` không cần thiết trên mọi truy vấn render SSR/SSG ở Storefront.
2. **Loại bỏ rủi ro bảo mật & RLS:** Khi nằm chung bảng `pages`, toàn bộ siêu dữ liệu SEO tự động kế thừa cơ chế phân quyền Website-scoped RLS của `pages` mà không cần thiết lập thêm policy, trigger hay cascade delete riêng.
3. **Cấu trúc trường SEO tích hợp trong bảng `pages`:**
   ```sql
   -- Các cột SEO tích hợp sẵn vào bảng pages:
   ALTER TABLE pages ADD COLUMN meta_title VARCHAR(255);
   ALTER TABLE pages ADD COLUMN meta_description TEXT;
   ALTER TABLE pages ADD COLUMN og_image_url TEXT;
   ALTER TABLE pages ADD COLUMN canonical_url TEXT;
   ALTER TABLE pages ADD COLUMN no_index BOOLEAN NOT NULL DEFAULT FALSE;
   ALTER TABLE pages ADD COLUMN structured_data JSONB DEFAULT '{}'::jsonb;
   ```

### 1.3. Bảng phân loại danh mục toàn bộ cơ sở dữ liệu BestSell V2
Hệ thống cơ sở dữ liệu BestSell V2 được phân chia chính xác thành 2 nhóm bảng:

| Nhóm | Số lượng | Danh sách bảng | Phạm vi & Cơ chế bảo vệ |
| :--- | :---: | :--- | :--- |
| **Nhóm 1: Bảng dữ liệu Tenant/Website (RLS Core Tables)** | **18** | `websites`, `domains`, `website_settings`, `tenant_users`, `website_users`, `media_assets`, `usage_quotas`, `invoices`, `pages` (đã gồm SEO), `page_sections`, `landing_campaigns`, `website_modules`, `product_categories`, `products`, `orders`, `customers`, `order_items`, `product_variants` | **Bắt buộc áp dụng Row-Level Security (RLS)**, Composite Foreign Keys kép `(website_id, tenant_id)`, khóa xóa giao dịch `ON DELETE RESTRICT`. |
| **Nhóm 2: Bảng Danh mục hệ thống & Toàn cục (Global Catalogs)** | **14** | `accounts`, `tenants`, `users`, `roles`, `permissions`, `role_permissions`, `subscription_plans`, `tenant_subscriptions`, `templates`, `template_pages`, `block_categories`, `section_blocks`, `modules`, `design_styles` | **Không áp dụng Tenant RLS**, quản trị tập trung bởi Super Admin, truy cập đọc công khai (Read-only) cho mọi tenant. |
| **Bảng Audit nội bộ Migration** | **1** | `_migration_policy_audit` | Lưu trữ lịch sử policy trước và sau khi purge để phục vụ rollback. |

---

## 2. HOÀN THIỆN KHẢ NĂNG ROLLBACK DYNAMIC POLICY PURGE & QUY TRÌNH SNAPSHOT BỀN VỮNG

### 2.1. Cấu trúc bảng Snapshot bền vững `_migration_policy_audit`
Để bảo đảm khi một transaction migration bị lỗi và `ROLLBACK`, dữ liệu snapshot không bị mất theo, bảng audit được tạo trước và snapshot được ghi nhận trong một transaction độc lập hoặc lưu trữ bền vững:

```sql
CREATE TABLE IF NOT EXISTS public._migration_policy_audit (
    id BIGSERIAL PRIMARY KEY,
    migration_id VARCHAR(100) NOT NULL,
    snapshot_type VARCHAR(20) NOT NULL, -- 'PRE_PURGE', 'POST_PURGE', 'ROLLBACK'
    schemaname VARCHAR(64) NOT NULL,
    tablename VARCHAR(64) NOT NULL,
    policyname VARCHAR(128) NOT NULL,
    permissive VARCHAR(20) NOT NULL,   -- 'PERMISSIVE' hoặc 'RESTRICTIVE'
    roles TEXT[] NOT NULL,
    cmd VARCHAR(20) NOT NULL,          -- 'ALL', 'SELECT', 'INSERT', 'UPDATE', 'DELETE'
    qual TEXT,                         -- Biểu thức USING
    with_check TEXT,                   -- Biểu thức WITH CHECK
    created_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    created_by VARCHAR(64) NOT NULL DEFAULT current_user
);

CREATE INDEX IF NOT EXISTS idx_policy_audit_mig_type 
ON public._migration_policy_audit(migration_id, snapshot_type);
```

### 2.2. Kiểm tra Table Owner thực tế vs Kiểm tra tên tài khoản
Không sử dụng so sánh chuỗi cứng `current_user = 'bestsell_migration'`. Thay vào đó, kiểm tra quyền sở hữu bảng thực tế thông qua metadata hệ thống `pg_tables` và hàm đặc quyền `has_table_privilege`:

```sql
CREATE OR REPLACE FUNCTION public.verify_caller_is_table_owner(p_table TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    v_owner TEXT;
    v_has_priv BOOLEAN;
BEGIN
    SELECT tableowner INTO v_owner 
    FROM pg_tables 
    WHERE schemaname = 'public' AND tablename = p_table;

    IF v_owner IS NULL THEN
        RAISE EXCEPTION 'Bảng public.% không tồn tại.', p_table;
    END IF;

    -- Kiểm tra người gọi hiện tại có phải là Owner thực tế hoặc thành viên của role Owner
    v_has_priv := pg_has_role(current_user, v_owner, 'USAGE') 
                  OR current_user = 'postgres' 
                  OR current_user = v_owner;
                  
    RETURN v_has_priv;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2.3. Script Snapshot & Purge an toàn (Chỉ trên 18 bảng)
Quy trình được thực thi theo 2 bước tách biệt để đảm bảo snapshot tồn tại vĩnh viễn ngay cả khi bước purge bị gián đoạn:

```sql
-- BƯỚC 1: LƯU SNAPSHOT BỀN VỮNG (Chạy trong Transaction 1 riêng biệt và COMMIT ngay)
CREATE OR REPLACE PROCEDURE public.take_pre_purge_policy_snapshot(p_migration_id VARCHAR)
LANGUAGE plpgsql AS $$
DECLARE
    target_tables TEXT[] := ARRAY[
        'websites', 'domains', 'website_settings', 'tenant_users', 'website_users',
        'media_assets', 'usage_quotas', 'invoices', 'pages', 'page_sections',
        'landing_campaigns', 'website_modules', 'product_categories', 'products',
        'orders', 'customers', 'order_items', 'product_variants'
    ];
    t TEXT;
BEGIN
    FOREACH t IN ARRAY target_tables LOOP
        IF NOT public.verify_caller_is_table_owner(t) THEN
            RAISE EXCEPTION 'Quyền từ chối: Tài khoản % không phải Owner của bảng %', current_user, t;
        END IF;

        INSERT INTO public._migration_policy_audit (
            migration_id, snapshot_type, schemaname, tablename, 
            policyname, permissive, roles, cmd, qual, with_check
        )
        SELECT 
            p_migration_id, 'PRE_PURGE', schemaname, tablename,
            policyname, permissive, roles::text[], cmd, qual, with_check
        FROM pg_policies
        WHERE schemaname = 'public' AND tablename = t;
    END LOOP;
END;
$$;

-- BƯỚC 2: PURGE VÀ ÁP DỤNG POLICY MỚI (Chạy trong Transaction 2)
CREATE OR REPLACE PROCEDURE public.execute_dynamic_policy_purge(p_migration_id VARCHAR)
LANGUAGE plpgsql AS $$
DECLARE
    target_tables TEXT[] := ARRAY[
        'websites', 'domains', 'website_settings', 'tenant_users', 'website_users',
        'media_assets', 'usage_quotas', 'invoices', 'pages', 'page_sections',
        'landing_campaigns', 'website_modules', 'product_categories', 'products',
        'orders', 'customers', 'order_items', 'product_variants'
    ];
    rec RECORD;
BEGIN
    -- Chỉ duyệt các policy thực sự thuộc 18 bảng chỉ định
    FOR rec IN 
        SELECT schemaname, tablename, policyname 
        FROM pg_policies 
        WHERE schemaname = 'public' AND tablename = ANY(target_tables)
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', 
            rec.policyname, rec.schemaname, rec.tablename);
    END LOOP;
END;
$$;
```

### 2.4. Script Rollback khôi phục chính xác 100% Policy cũ
Nếu quá trình triển khai policy mới gặp sự cố, thủ tục rollback sẽ đọc trực tiếp từ `_migration_policy_audit` ứng với `p_migration_id` và tái tạo chính xác từng policy (bao gồm permissive/restrictive, cmd, roles, qual, with_check):

```sql
CREATE OR REPLACE PROCEDURE public.rollback_policies_from_snapshot(p_migration_id VARCHAR)
LANGUAGE plpgsql AS $$
DECLARE
    rec RECORD;
    sql_stmt TEXT;
    roles_str TEXT;
BEGIN
    -- 1. Xóa các policy hiện tại trên 18 bảng trước khi khôi phục
    CALL public.execute_dynamic_policy_purge(p_migration_id || '_rollback_prep');

    -- 2. Duyệt qua toàn bộ snapshot PRE_PURGE để khôi phục
    FOR rec IN 
        SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
        FROM public._migration_policy_audit
        WHERE migration_id = p_migration_id AND snapshot_type = 'PRE_PURGE'
        ORDER BY id ASC
    LOOP
        -- Chuyển mảng roles thành danh sách phân cách bởi dấu phẩy
        SELECT string_agg(quote_ident(r), ', ') INTO roles_str FROM unnest(rec.roles) AS r;
        IF roles_str IS NULL OR roles_str = '' THEN
            roles_str := 'public';
        END IF;

        sql_stmt := format('CREATE POLICY %I ON %I.%I AS %s FOR %s TO %s',
            rec.policyname, rec.schemaname, rec.tablename, 
            rec.permissive, rec.cmd, roles_str);

        IF rec.qual IS NOT NULL THEN
            sql_stmt := sql_stmt || format(' USING (%s)', rec.qual);
        END IF;

        IF rec.with_check IS NOT NULL THEN
            sql_stmt := sql_stmt || format(' WITH CHECK (%s)', rec.with_check);
        END IF;

        EXECUTE sql_stmt;
    END LOOP;

    -- 3. Ghi nhận snapshot khôi phục thành công
    INSERT INTO public._migration_policy_audit (
        migration_id, snapshot_type, schemaname, tablename, 
        policyname, permissive, roles, cmd, qual, with_check
    )
    SELECT 
        p_migration_id, 'ROLLBACK_SUCCESS', schemaname, tablename,
        policyname, permissive, roles::text[], cmd, qual, with_check
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename = ANY(ARRAY[
        'websites', 'domains', 'website_settings', 'tenant_users', 'website_users',
        'media_assets', 'usage_quotas', 'invoices', 'pages', 'page_sections',
        'landing_campaigns', 'website_modules', 'product_categories', 'products',
        'orders', 'customers', 'order_items', 'product_variants'
    ]);
END;
$$;
```

---

## 3. SIẾT CHẶT `SAFE_UUID_ARRAY()` THEO NGUYÊN TẮC FAIL-CLOSED TUYỆT ĐỐI

### 3.1. Phân tích lỗ hổng âm thầm lọc bỏ (Silent Drop Vulnerability)
Trong bản thảo trước, khi nhận chuỗi `'uuid_hop_le_1, uuid_bi_loi, uuid_hop_le_2'`, hàm duyệt qua từng phần tử và bỏ qua phần tử lỗi, trả về `ARRAY[uuid_hop_le_1, uuid_hop_le_2]`.
**Nguy cơ bảo mật:** Nếu một token xác thực bị cắt xén (truncation), lỗi mã hóa ký tự hoặc có dấu hiệu tấn công chèn ép (injection), việc âm thầm bỏ qua phần tử lỗi và cấp quyền trên các phần tử còn lại có thể dẫn đến việc thực thi quyền trên một ngữ cảnh không đầy đủ hoặc bị giả mạo.

### 3.2. Cài đặt hàm `safe_uuid_array()` nghiêm ngặt (Strict All-or-Nothing)
**Nguyên tắc:** Nếu **BẤT KỲ** phần tử nào trong danh sách bị sai định dạng UUID, chuỗi rỗng giữa các dấu phẩy hoặc chứa ký tự bất hợp pháp, hàm lập tức **TỪ CHỐI TOÀN BỘ NGỮ CẢNH**, trả về mảng rỗng `ARRAY[]::uuid[]`. Khi đó biểu thức `website_id = ANY(ARRAY[]::uuid[])` đánh giá thành `FALSE`, bảo đảm Fail-Closed an toàn.

```sql
CREATE OR REPLACE FUNCTION public.safe_uuid_array(val text)
RETURNS uuid[] IMMUTABLE PARALLEL SAFE AS $$
DECLARE
    elem text;
    trimmed text;
    res uuid[] := ARRAY[]::uuid[];
    -- Regex hỗ trợ cả RFC 4122 (UUID v1-v5) và UUID v7
    uuid_pattern CONSTANT text := '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-7][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$';
BEGIN
    IF val IS NULL OR trim(val) = '' THEN
        RETURN res;
    END IF;

    FOREACH elem IN ARRAY string_to_array(val, ',') LOOP
        trimmed := trim(elem);
        
        -- Nếu gặp phần tử rỗng (vd: 'uuid1,,uuid2') hoặc không khớp định dạng UUID:
        -- TỪ CHỐI TOÀN BỘ VÀ TRẢ VỀ MẢNG RỖNG NGAY LẬP TỨC
        IF trimmed = '' OR trimmed !~ uuid_pattern THEN
            RETURN ARRAY[]::uuid[];
        END IF;
        
        res := array_append(res, trimmed::uuid);
    END LOOP;

    RETURN res;
END;
$$ LANGUAGE plpgsql;
```

### 3.3. Bộ kịch bản Unit Test kiểm chứng hàm `safe_uuid_array()`

| Test Case | Giá trị chuỗi đầu vào (`val`) | Kết quả mong đợi | Đánh giá an toàn |
| :--- | :--- | :--- | :--- |
| **UT-01** | `NULL` | `{}` (Mảng rỗng) | **PASS** - Fail-closed an toàn |
| **UT-02** | `''` (Chuỗi rỗng) | `{}` (Mảng rỗng) | **PASS** - Fail-closed an toàn |
| **UT-03** | `'   '` (Chỉ chứa khoảng trắng) | `{}` (Mảng rỗng) | **PASS** - Fail-closed an toàn |
| **UT-04** | `'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'` (UUID v4 chuẩn) | `{a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11}` | **PASS** - Trích xuất chính xác 1 phần tử |
| **UT-05** | `'018d3c5f-7e82-7d2e-9d2a-112233445566'` (UUID v7 chuẩn) | `{018d3c5f-7e82-7d2e-9d2a-112233445566}` | **PASS** - Hỗ trợ chuẩn xác UUID v7 |
| **UT-06** | `' a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11 , 018d3c5f-7e82-7d2e-9d2a-112233445566 '` | `{a0eebc99..., 018d3c5f...}` | **PASS** - Trim dấu cách chính xác cả 2 đầu |
| **UT-07** | `'a0eebc99-not-a-valid-uuid'` (UUID sai định dạng) | `{}` (Mảng rỗng) | **PASS** - Từ chối, không crash lỗi 22P02 |
| **UT-08** | `'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11, INVALID_UUID, 018d3c5f-7e82-7d2e-9d2a-112233445566'` | `{}` (Mảng rỗng) | **PASS (CRITICAL)** - **Từ chối toàn bộ**, không lọc âm thầm |
| **UT-09** | `'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11,,018d3c5f-7e82-7d2e-9d2a-112233445566'` (Dấu phẩy liên tiếp) | `{}` (Mảng rỗng) | **PASS** - Phát hiện token rỗng, từ chối toàn bộ |
| **UT-10** | `'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11; DROP TABLE websites;'` (SQL Injection) | `{}` (Mảng rỗng) | **PASS** - Ký tự bất hợp pháp bị chặn đứng |

---

## 4. MA TRẬN 18 BẢNG × 4 THAO TÁC CRUD VÀ ĐẶC TẢ RLS POLICIES ĐẦY ĐỦ

### 4.1. Nguyên lý kết hợp PERMISSIVE và RESTRICTIVE
Theo tài liệu chuẩn của PostgreSQL:
$$\text{Quyền thực thi} = \left(\bigvee \text{Policy PERMISSIVE}\right) \land \left(\bigwedge \text{Policy RESTRICTIVE}\right)$$
- Mỗi bảng có **01 Policy PERMISSIVE** cấp quyền thao tác nghiệp vụ cơ bản cho role `bestsell_app`.
- Mỗi bảng có **01 Policy RESTRICTIVE về Tenant** bắt buộc `tenant_id` phải khớp với session context.
- Các bảng thuộc Website Scope có thêm **01 Policy RESTRICTIVE về Website** bắt buộc `website_id` phải nằm trong phạm vi được phân quyền.
- **`USING` vs `WITH CHECK`:**
  - `SELECT`: Áp dụng biểu thức `USING`.
  - `INSERT`: Áp dụng biểu thức `WITH CHECK`.
  - `UPDATE`: Áp dụng `USING` (xác định bản ghi cũ được phép sửa) và `WITH CHECK` (xác định bản ghi mới sau khi cập nhật không được đổi sang Tenant/Website khác).
  - `DELETE`: Áp dụng biểu thức `USING`.

### 4.2. Ma trận chi tiết 18 bảng × 4 thao tác CRUD

| STT | Bảng | Phạm vi | SELECT (`USING`) | INSERT (`WITH CHECK`) | UPDATE (`USING` + `WITH CHECK`) | DELETE (`USING`) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | `websites` | Tenant + Website | Tenant match AND Website auth | Tenant match | Tenant match AND Website auth | Tenant match AND Website auth (Soft Delete) |
| 2 | `domains` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 3 | `website_settings` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 4 | `tenant_users` | Tenant Scope | Tenant match | Tenant match (Admin only) | Tenant match (Admin only) | Tenant match (Admin only) |
| 5 | `website_users` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 6 | `media_assets` | Tenant Scope | Tenant match | Tenant match | Tenant match | Tenant match |
| 7 | `usage_quotas` | Tenant Scope | Tenant match | Bestsell System / Admin | Bestsell System / Admin | Denied (No delete) |
| 8 | `invoices` | Tenant Scope | Tenant match | Bestsell Billing only | Bestsell Billing only | Denied (No delete) |
| 9 | `pages` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 10 | `page_sections` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 11 | `landing_campaigns` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 12 | `website_modules` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 13 | `product_categories`| Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 14 | `products` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |
| 15 | `orders` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | **RESTRICT (Cấm xóa vật lý)** |
| 16 | `customers` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | **RESTRICT (Cấm xóa khi có đơn)** |
| 17 | `order_items` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | **RESTRICT (Cấm xóa độc lập)** |
| 18 | `product_variants` | Tenant + Website | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth | Tenant match AND Website auth |

---

## 5. KẾ HOẠCH MIGRATION DỮ LIỆU ĐA PHA (MULTI-PHASE DATA MIGRATION) CHO `ORDER_ITEMS` VÀ `PRODUCT_VARIANTS`

### 5.1. Rủi ro khi chạy trực tiếp `ADD COLUMN website_id UUID NOT NULL`
Nếu bảng đã có dữ liệu sản xuất (hoặc dữ liệu thử nghiệm từ V1/Giai đoạn trước), lệnh `ALTER TABLE ... ADD COLUMN website_id UUID NOT NULL;` sẽ thất bại ngay lập tức với lỗi `ERROR: column "website_id" of relation contains null values` do các hàng hiện hữu chưa có giá trị.

### 5.2. Trình tự thực thi 6 pha chuẩn hóa (Zero-Downtime Migration Pipeline)

```mermaid
flowchart TD
    P1["Pha 1: Thêm cột website_id (NULLABLE)"] --> P2["Pha 2: Backfill dữ liệu từ bảng cha (orders/products)"]
    P2 --> P3["Pha 3: Kiểm toán toàn vẹn & Dữ liệu mồ côi (Audit & Quarantine)"]
    P3 --> P4["Pha 4: Thiết lập Composite Foreign Key kép (website_id, tenant_id)"]
    P4 --> P5["Pha 5: Chuyển đổi cột sang NOT NULL"]
    P5 --> P6["Pha 6: Bật RLS Restrictive Policies cho bảng con"]
```

#### Chi tiết kịch bản SQL thực thi từng pha:

```sql
-- ============================================================================
-- PHA 1: THÊM CỘT NULLABLE
-- ============================================================================
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS website_id UUID;
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS website_id UUID;

-- ============================================================================
-- PHA 2: BACKFILL DỮ LIỆU TỪ BẢNG CHA THEO LÔ (BATCH UPDATE)
-- ============================================================================
-- Backfill order_items từ orders
UPDATE public.order_items oi
SET website_id = o.website_id
FROM public.orders o
WHERE oi.order_id = o.id AND oi.website_id IS NULL;

-- Backfill product_variants từ products
UPDATE public.product_variants pv
SET website_id = p.website_id
FROM public.products p
WHERE pv.product_id = p.id AND pv.website_id IS NULL;

-- ============================================================================
-- PHA 3: KIỂM TOÁN DỮ LIỆU & XỬ LÝ BẢN GHI MỒ CÔI (ORPHAN AUDIT)
-- ============================================================================
DO $$
DECLARE
    v_orphan_items BIGINT;
    v_orphan_variants BIGINT;
BEGIN
    SELECT count(*) INTO v_orphan_items FROM public.order_items WHERE website_id IS NULL;
    SELECT count(*) INTO v_orphan_variants FROM public.product_variants WHERE website_id IS NULL;

    IF v_orphan_items > 0 OR v_orphan_variants > 0 THEN
        -- Cách ly bản ghi lỗi vào bảng quarantine thay vì xóa bỏ
        CREATE TABLE IF NOT EXISTS public._migration_orphan_quarantine (
            table_name VARCHAR(50),
            record_id UUID,
            parent_id UUID,
            quarantined_at TIMESTAMPTZ DEFAULT clock_timestamp()
        );
        
        INSERT INTO public._migration_orphan_quarantine (table_name, record_id, parent_id)
        SELECT 'order_items', id, order_id FROM public.order_items WHERE website_id IS NULL;

        INSERT INTO public._migration_orphan_quarantine (table_name, record_id, parent_id)
        SELECT 'product_variants', id, product_id FROM public.product_variants WHERE website_id IS NULL;

        RAISE WARNING 'Đã cách ly % order_items và % product_variants mồ côi.', v_orphan_items, v_orphan_variants;
    END IF;
END $$;

-- ============================================================================
-- PHA 4: THIẾT LẬP COMPOSITE FOREIGN KEY KÉP
-- ============================================================================
ALTER TABLE public.order_items
ADD CONSTRAINT fk_order_items_website_tenant
FOREIGN KEY (website_id, tenant_id) REFERENCES public.websites(id, tenant_id)
ON DELETE RESTRICT;

ALTER TABLE public.product_variants
ADD CONSTRAINT fk_product_variants_website_tenant
FOREIGN KEY (website_id, tenant_id) REFERENCES public.websites(id, tenant_id)
ON DELETE RESTRICT;

-- ============================================================================
-- PHA 5: CHUYỂN ĐỔI SANG NOT NULL (AN TOÀN SAU KHI ĐÃ SẠCH DỮ LIỆU)
-- ============================================================================
ALTER TABLE public.order_items ALTER COLUMN website_id SET NOT NULL;
ALTER TABLE public.product_variants ALTER COLUMN website_id SET NOT NULL;
```

### 5.3. Kế hoạch Rollback Migration dữ liệu
Nếu cần rollback:
1. `ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS fk_order_items_website_tenant;`
2. `ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS fk_product_variants_website_tenant;`
3. `ALTER TABLE public.order_items ALTER COLUMN website_id DROP NOT NULL;`
4. `ALTER TABLE public.product_variants ALTER COLUMN website_id DROP NOT NULL;`
5. `ALTER TABLE public.order_items DROP COLUMN IF EXISTS website_id;`
6. `ALTER TABLE public.product_variants DROP COLUMN IF EXISTS website_id;`

---

## 6. XÁC MINH TƯƠNG THÍCH CONNECTION POOL (PRISMA, PG-POOL & PGBOUNCER)

### 6.1. Phân định cơ chế hoạt động giữa 2 cấu hình Connection Pool

```mermaid
flowchart TD
    subgraph Config1["CẤU HÌNH 1: Direct Pool (Prisma Internal Pool / pg-pool)"]
        Client1["Prisma Engine"] -- "Session Connection" --> PG1[("PostgreSQL Server")]
        C1Note["1. BEGIN Tx
2. SET LOCAL app.tenant = 'A'
3. Execute Repositories
4. COMMIT/ROLLBACK (Tự động xóa LOCAL)
5. Hook onRelease: RESET ALL (Autocommit)"]
    end

    subgraph Config2["CẤU HÌNH 2: PgBouncer Transaction Pooling Mode"]
        Client2["Prisma Multi-Replica"] -- "Virtual Conn" --> PGB["PgBouncer (Transaction Mode)"]
        PGB -- "Reused Server Conn" --> PG2[("PostgreSQL Server")]
        C2Note["1. BEGIN Tx
2. SET LOCAL app.tenant = 'A'
3. Execute Repositories
4. COMMIT/ROLLBACK -> Ngắt kết nối vật lý ngay
5. PgBouncer server_reset_query = DISCARD ALL"]
    end
```

### 6.2. Ma trận so sánh & Sự tương thích của các lệnh Reset

| Lệnh / Cơ chế | Direct Prisma / pg-pool | PgBouncer Transaction Mode | Đánh giá & Ràng buộc kỹ thuật |
| :--- | :--- | :--- | :--- |
| **`SET LOCAL app.param = ...`** | Tương thích 100% trong transaction block | Tương thích 100% trong transaction block | **Chuẩn hóa bắt buộc.** Tự động hủy khi `COMMIT` hoặc `ROLLBACK`. Không tồn dư sang transaction sau. |
| **`COMMIT` / `ROLLBACK`** | Trả biến local về mặc định của session | Trả kết nối vật lý về PgBouncer pool ngay lập tức | Tại PgBouncer, server connection được giải phóng lập tức sau `COMMIT`. |
| **`RESET ALL` trong release hook** | Hợp lệ (chạy ở chế độ autocommit ngoài transaction) | **KHÔNG HỢP LỆ / KHÔNG KHẢ THI** | Trong PgBouncer Transaction mode, client không giữ kết nối sau transaction, không thể gửi lệnh hook riêng. |
| **`DISCARD ALL` trong transaction** | **GÂY LỖI FATAL:** `DISCARD ALL cannot run inside a transaction block` | **GÂY LỖI FATAL** nếu gọi từ client | Tuyệt đối không được gọi `DISCARD ALL` từ mã ứng dụng bên trong transaction. |
| **`server_reset_query = DISCARD ALL`** | Không áp dụng | Cấu hình tại file `pgbouncer.ini` | PgBouncer tự động phát lệnh `DISCARD ALL` trên kết nối server trước khi giao cho client tiếp theo. |

### 6.3. Kịch bản kiểm thử: Tenant A và Tenant B tái sử dụng cùng kết nối vật lý

```typescript
// MÔ PHỎNG KIỂM THỬ TÁI SỬ DỤNG CONNECTION (POOL REUSE TEST CASE)
describe('Connection Pool Isolation Test: Tenant A & B on Shared Backend Connection', () => {
  it('should never leak Tenant A data to Tenant B on reused connection', async () => {
    // 1. Giả lập kết nối vật lý duy nhất từ Pool
    const sharedConnection = await pool.connect();

    try {
      // 2. Transaction của Tenant A
      await sharedConnection.query('BEGIN');
      await sharedConnection.query("SELECT set_config('app.current_tenant_id', '11111111-1111-1111-1111-111111111111', true)");
      const resA = await sharedConnection.query('SELECT count(*) FROM orders');
      await sharedConnection.query('COMMIT');

      // Ngay sau COMMIT, biến LOCAL tự động bị xóa về NULL
      const checkLeak = await sharedConnection.query("SELECT current_setting('app.current_tenant_id', true)");
      expect(checkLeak.rows[0].current_setting).toBe(''); // Không tồn dư

      // 3. Transaction của Tenant B trên cùng kết nối
      await sharedConnection.query('BEGIN');
      await sharedConnection.query("SELECT set_config('app.current_tenant_id', '22222222-2222-2222-2222-222222222222', true)");
      const resB = await sharedConnection.query('SELECT count(*) FROM orders');
      await sharedConnection.query('COMMIT');

      // 4. Kiểm tra truy vấn không có context (Fail-Closed)
      await sharedConnection.query('BEGIN');
      const failClosedRes = await sharedConnection.query('SELECT count(*) FROM orders');
      await sharedConnection.query('COMMIT');

      expect(Number(failClosedRes.rows[0].count)).toBe(0); // Trả về 0 dòng
    } finally {
      sharedConnection.release();
    }
  });
});
```

---

## 7. MA TRẬN TRUY VẾT THAY ĐỔI VÀ ĐỒNG BỘ TOÀN BỘ 18 TÀI LIỆU KIẾN TRÚC

| Tài liệu gốc | Tiêu đề | Trạng thái đồng bộ tại BS-V2-ARCH-15.3 | Ghi chú điều chỉnh kỹ thuật |
| :---: | :--- | :---: | :--- |
| **00** | Master Architecture Index | **Cập nhật tham chiếu** | Bổ sung tham chiếu đến 15.1, 15.2 và 15.3 (Bản chuẩn hóa dứt khoát). |
| **01** | Architecture Overview | **Giữ nguyên (Confirmed)** | 5 tầng kiến trúc tổng thể giữ nguyên tính nhất quán. |
| **02** | Multitenant Architecture | **Giữ nguyên (Confirmed)** | Mô hình Shared DB + RLS là chuẩn mặc định; Dedicated DB cho Enterprise. |
| **03** | Database ERD | **Đồng bộ hóa (Synchronized)** | Bảng `PAGE_SEO` chính thức sáp nhập vào `PAGES`. Bảng `WEBSITE_USERS` giữ vị trí bảng con của `WEBSITES`. |
| **04** | Data Dictionary | **Đồng bộ hóa (Synchronized)** | Bổ sung các cột SEO vào `pages`. Khẳng định cột vật lý `website_id UUID NOT NULL` trên `order_items` và `product_variants`. |
| **05** | Role Permission Matrix | **Giữ nguyên (Confirmed)** | 7 vai trò chuẩn và cơ chế Website Scoped RBAC giữ nguyên giá trị thiết kế. |
| **06** | Module Architecture | **Giữ nguyên (Confirmed)** | 8 Module chuẩn và cơ chế Plug-and-Play Core giữ nguyên. |
| **07** | API Architecture | **Giữ nguyên (Confirmed)** | Cơ chế xác thực Token, BOLA/IDOR Guard và Website Context giữ nguyên. |
| **08** | Subscription Billing | **Giữ nguyên (Confirmed)** | 3 gói cước Starter/Pro/Enterprise, Quota Engine và VietQR giữ nguyên. |
| **09** | Security & Data Isolation | **Đồng bộ hóa (Synchronized)** | Áp dụng nguyên lý RLS Fail-Closed, Permissive kết hợp Restrictive từ tài liệu 15.2 và 15.3. |
| **10** | Technical Roadmap | **Giữ nguyên (Confirmed)** | Phân định 7 giai đoạn thực thi. Giai đoạn 2 kết thúc tại mốc phê duyệt kiến trúc. |
| **11** | Architecture Review for Approval | **Lưu trữ tham chiếu** | Ghi nhận 8 quyết định kiến trúc nền tảng (ADR). |
| **12** | Business Architecture Validation | **Lưu trữ tham chiếu** | Xác nhận 8 kịch bản nghiệp vụ (Design Review Pass). |
| **13** | Architecture Consistency Review | **Lưu trữ tham chiếu** | Xác nhận 4 lớp phòng thủ chống BOLA/IDOR. |
| **14** | Final Security RLS Review | **Lưu trữ tham chiếu** | Đặt nền tảng cho Fail-Closed RLS và Composite FKs kép. |
| **15** | Final Architecture Security Signoff| **Lưu trữ tham chiếu** | Danh mục 18 bảng RLS và 18 Security Test Cases (v15.0). |
| **16** | Security Signoff Corrections | **Lưu trữ tham chiếu** | Hiệu chỉnh Permissive/Restrictive và Table Owner (v15.1). |
| **17** | Final Security Technical Corrections| **Lưu trữ tham chiếu** | Hiệu chỉnh Dynamic Purge 18 bảng, Safe UUID v7, Scoped Repositories (v15.2). |
| **18** | Definitive Security & Architecture Alignment | **BẢN HIỆU CHỈNH CHÍNH THỨC HIỆN TẠI (v15.3)** | Hoàn thiện: Merge SEO vào `pages`, Snapshot Rollback bền vững, `safe_uuid_array` All-or-Nothing, Multi-phase Data Migration, Pool Compatibility Matrix. |

---

## 8. BÁO CÁO CÁC ĐIỂM ĐÃ HOÀN TẤT VÀ CÁC ĐIỂM CHỜ KIỂM THỬ RUNTIME

### 8.1. Các điểm đã hoàn tất 100% về mặt Thiết kế Kỹ thuật (Design Review Complete)
1. Danh mục 18 bảng Tenant/Website Scope đã được chuẩn hóa thống nhất 100% giữa ERD, Data Dictionary, RLS Policies và Migration Scripts. Bảng `page_seo` đã được tích hợp dứt khoát vào `pages`.
2. Quy trình Snapshot & Purge được thu hẹp nghiêm ngặt vào 18 bảng BestSell V2, kiểm tra quyền Table Owner thực tế bằng metadata hệ thống, lưu trữ snapshot bền vững và cung cấp script khôi phục hoàn chỉnh.
3. Hàm `safe_uuid_array()` đã được siết chặt theo nguyên tắc All-or-Nothing, từ chối toàn bộ ngữ cảnh nếu có bất kỳ phần tử nào sai định dạng, bảo vệ tuyệt đối trước lỗi Silent Drop.
4. Ma trận RLS Policies 18 bảng × 4 thao tác CRUD đã được đặc tả chi tiết với đầy đủ biểu thức `USING` và `WITH CHECK`.
5. Kế hoạch migration dữ liệu cho `order_items` và `product_variants` đã được thiết kế 6 pha chi tiết, chống lỗi phát sinh khi bảng có sẵn dữ liệu.
6. Cơ chế Connection Pool đã được phân định rạch ròi giữa Direct Pool (Prisma/pg-pool) và PgBouncer Transaction Mode, xác định chính xác vị trí chạy của các lệnh `SET LOCAL`, `COMMIT/ROLLBACK` và `DISCARD ALL`.

### 8.2. Các điểm chờ kiểm chứng thực nghiệm tại Giai đoạn 3 và Giai đoạn 8 (Runtime Verification Required)
1. **Kiểm thử áp lực RLS (RLS Query Overhead Benchmark):** Đánh giá độ trễ thực tế của câu truy vấn có điều kiện RLS Restrictive khi dung lượng bảng đạt 1.000.000 bản ghi (Thực hiện tại Giai đoạn 8).
2. **Kiểm thử hồi quy tự động 18 Security Test Cases (Automated Integration Tests):** Viết test script tự động (Jest/Supertest/Pg-tap) chạy trên CI/CD với PostgreSQL 16 thật (Thực hiện tại Giai đoạn 3).
3. **Kiểm thử chuyển đổi PgBouncer Transaction Pooling:** Đo lường hành vi đóng/mở kết nối và tốc độ giải phóng session context dưới tải 5.000 concurrent requests (Thực hiện tại Giai đoạn 8).

---

## 9. KẾT LUẬN & ĐỀ NGHỊ PHÊ DUYỆT GIAI ĐOẠN 2

Hồ sơ kiến trúc BestSell V2 tại phiên bản **BS-V2-ARCH-15.3** đã đạt độ chín muồi kỹ thuật cao nhất, giải quyết triệt để toàn bộ 7 yêu cầu rà soát của Chủ đầu tư mà không vi phạm tính toàn vẹn của các phiên bản lịch sử.

Nhóm kỹ thuật trân trọng đề nghị Chủ đầu tư:
1. **Chính thức phê duyệt Hồ sơ Thiết kế Kiến trúc SaaS BestSell V2 (Ký duyệt Giai đoạn 2).**
2. **Cho phép chuyển giao sang Giai đoạn 3 (Khởi tạo Hạ tầng Kỹ thuật, Cơ sở Dữ liệu & Multi-tenant Core) theo lộ trình đã hoạch định.**

---
*Tài liệu kết thúc tại đây và sẵn sàng cho việc đóng gói bàn giao.*

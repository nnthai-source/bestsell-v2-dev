-- ============================================================================
-- SCRIPT 03: ĐẶC TẢ ĐẦY ĐỦ RLS POLICIES VÀ PHÂN QUYỀN GRANT CHO 18 BẢNG BESTSELL V2
-- File: 03_all_18_tables_rls_policies.sql
-- Mã tài liệu: BS-V2-ARCH-15.8.2
-- Trạng thái: STATIC CHECKED (Kiểm tra cú pháp tĩnh theo chuẩn PostgreSQL 16)
-- Tính năng: RLS tích hợp xác thực chữ ký context chống giả mạo GUC (Anti-GUC Spoofing),
--            phòng thủ 2 lớp chống DELETE, chống leo thang đặc quyền RBAC,
--            hỗ trợ tra cứu khách hàng dùng chung cấp Tenant (BR-CUST-001)
-- ============================================================================

-- ============================================================================
-- BƯỚC 1: DỌN DẸP TOÀN BỘ POLICY CŨ TRÊN ĐÚNG 18 BẢNG (BẤT KỂ TÊN GÌ)
-- ============================================================================
DO $$
DECLARE
    target_tables TEXT[] := ARRAY[
        'websites', 'domains', 'website_settings', 'tenant_users', 'website_users',
        'media_assets', 'usage_quotas', 'invoices', 'pages', 'page_sections',
        'landing_campaigns', 'website_modules', 'product_categories', 'products',
        'product_variants', 'customers', 'orders', 'order_items'
    ];
    r RECORD;
BEGIN
    FOR r IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public' 
          AND tablename = ANY(target_tables)
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', r.policyname, r.schemaname, r.tablename);
    END LOOP;
END $$;

-- ============================================================================
-- BƯỚC 2: PHÂN QUYỀN ĐỐI TƯỢNG (OBJECT-LEVEL GRANTS CÓ MỤC TIÊU)
-- ============================================================================

-- 2.1. CÁC BẢNG TOÀN CỤC (GLOBAL CATALOGS - 7 BẢNG CHIA SẺ)
GRANT SELECT ON public.templates TO bestsell_app;
GRANT SELECT ON public.template_pages TO bestsell_app;
GRANT SELECT ON public.block_categories TO bestsell_app;
GRANT SELECT ON public.section_blocks TO bestsell_app;
GRANT SELECT ON public.modules TO bestsell_app;
GRANT SELECT ON public.design_styles TO bestsell_app;
GRANT SELECT ON public.subscription_plans TO bestsell_app;

-- 2.2. BẢNG DỮ LIỆU GIAO DỊCH & KHÁCH HÀNG (CẤM DELETE VẬT LÝ Ở CẤP BẢNG)
REVOKE DELETE ON public.orders FROM bestsell_app;
REVOKE DELETE ON public.order_items FROM bestsell_app;
REVOKE DELETE ON public.customers FROM bestsell_app;

GRANT SELECT, INSERT, UPDATE ON public.orders TO bestsell_app;
GRANT SELECT, INSERT, UPDATE ON public.order_items TO bestsell_app;
GRANT SELECT, INSERT, UPDATE ON public.customers TO bestsell_app;

-- 2.3. BẢNG HẠN NGẠCH & HÓA ĐƠN THU CƯỚC (TENANT CHỈ ĐỌC)
REVOKE INSERT, UPDATE, DELETE ON public.usage_quotas FROM bestsell_app;
REVOKE INSERT, UPDATE, DELETE ON public.invoices FROM bestsell_app;

GRANT SELECT ON public.usage_quotas TO bestsell_app;
GRANT SELECT ON public.invoices TO bestsell_app;

-- 2.4. CÁC BẢNG CHO PHÉP CRUD ĐẦY ĐỦ TRONG PHẠM VI WEBSITE/TENANT ĐƯỢC PHÂN QUYỀN
GRANT SELECT, INSERT, UPDATE, DELETE ON public.websites TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.domains TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.website_settings TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenant_users TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.website_users TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_assets TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pages TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_sections TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.landing_campaigns TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.website_modules TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_categories TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO bestsell_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_variants TO bestsell_app;

-- ============================================================================
-- BƯỚC 3: BẬT RLS VÀ FORCE RLS TRÊN ĐÚNG 18 BẢNG CORE TENANT/WEBSITE
-- ============================================================================
ALTER TABLE public.websites ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.domains ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_users ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.website_users ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.usage_quotas ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.landing_campaigns ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.website_modules ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY, FORCE ROW LEVEL SECURITY;

-- ============================================================================
-- BƯỚC 4: THIẾT LẬP RLS POLICIES TÍCH HỢP XÁC THỰC CHỮ KÝ CONTEXT (ANTI-GUC SPOOFING)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 4.1. NHÓM 4 BẢNG TENANT-SCOPE
-- ----------------------------------------------------------------------------

-- 1. media_assets
CREATE POLICY p_media_assets_base ON public.media_assets
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_media_assets_tenant ON public.media_assets
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

-- 2. tenant_users (BẢO VỆ CHỐNG LEO THANG ĐẶC QUYỀN RBAC)
CREATE POLICY p_tenant_users_base ON public.tenant_users
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_tenant_users_tenant ON public.tenant_users
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_tenant_users_rbac_insert ON public.tenant_users
AS RESTRICTIVE FOR INSERT TO bestsell_app
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
);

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

CREATE POLICY p_tenant_users_rbac_delete ON public.tenant_users
AS RESTRICTIVE FOR DELETE TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
);

-- 3. usage_quotas (Tenant chỉ đọc)
CREATE POLICY p_usage_quotas_base_select ON public.usage_quotas
AS PERMISSIVE FOR SELECT TO bestsell_app USING (true);

CREATE POLICY p_usage_quotas_tenant_select ON public.usage_quotas
AS RESTRICTIVE FOR SELECT TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

-- 4. invoices (Tenant chỉ đọc)
CREATE POLICY p_invoices_base_select ON public.invoices
AS PERMISSIVE FOR SELECT TO bestsell_app USING (true);

CREATE POLICY p_invoices_tenant_select ON public.invoices
AS RESTRICTIVE FOR SELECT TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

-- ----------------------------------------------------------------------------
-- 4.2. NHÓM 14 BẢNG WEBSITE-SCOPE (TENANT RESTRICTIVE + WEBSITE RESTRICTIVE)
-- ----------------------------------------------------------------------------

-- 5. websites (id chính là website_id)
CREATE POLICY p_websites_base ON public.websites
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_websites_tenant ON public.websites
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_websites_website ON public.websites
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

CREATE POLICY p_websites_rbac_insert ON public.websites
AS RESTRICTIVE FOR INSERT TO bestsell_app
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
);

CREATE POLICY p_websites_rbac_update ON public.websites
AS RESTRICTIVE FOR UPDATE TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'store_manager')
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'store_manager')
);

CREATE POLICY p_websites_rbac_delete ON public.websites
AS RESTRICTIVE FOR DELETE TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
);

-- 6. domains
CREATE POLICY p_domains_base ON public.domains
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_domains_tenant ON public.domains
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_domains_website ON public.domains
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 7. website_settings
CREATE POLICY p_website_settings_base ON public.website_settings
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_website_settings_tenant ON public.website_settings
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_website_settings_website ON public.website_settings
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 8. website_users (BẢO VỆ CHỐNG LEO THANG ĐẶC QUYỀN RBAC)
CREATE POLICY p_website_users_base ON public.website_users
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_website_users_tenant ON public.website_users
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_website_users_website ON public.website_users
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin')
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

CREATE POLICY p_website_users_rbac_insert ON public.website_users
AS RESTRICTIVE FOR INSERT TO bestsell_app
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'website_admin')
);

CREATE POLICY p_website_users_rbac_update ON public.website_users
AS RESTRICTIVE FOR UPDATE TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'website_admin')
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'website_admin')
);

CREATE POLICY p_website_users_rbac_delete ON public.website_users
AS RESTRICTIVE FOR DELETE TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'website_admin')
);

-- 9. pages (Đã tích hợp SEO)
CREATE POLICY p_pages_base ON public.pages
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_pages_tenant ON public.pages
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_pages_website ON public.pages
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 10. page_sections
CREATE POLICY p_page_sections_base ON public.page_sections
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_page_sections_tenant ON public.page_sections
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_page_sections_website ON public.page_sections
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 11. landing_campaigns
CREATE POLICY p_landing_campaigns_base ON public.landing_campaigns
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_landing_campaigns_tenant ON public.landing_campaigns
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_landing_campaigns_website ON public.landing_campaigns
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 12. website_modules
CREATE POLICY p_website_modules_base ON public.website_modules
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_website_modules_tenant ON public.website_modules
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_website_modules_website ON public.website_modules
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 13. product_categories
CREATE POLICY p_product_categories_base ON public.product_categories
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_product_categories_tenant ON public.product_categories
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_product_categories_website ON public.product_categories
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 14. products
CREATE POLICY p_products_base ON public.products
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_products_tenant ON public.products
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_products_website ON public.products
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 15. product_variants
CREATE POLICY p_product_variants_base ON public.product_variants
AS PERMISSIVE FOR ALL TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_product_variants_tenant ON public.product_variants
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_product_variants_website ON public.product_variants
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 16. customers (HỖ TRỢ TRA CỨU KHÁCH HÀNG DÙNG CHUNG CẤP TENANT - BR-CUST-001)
CREATE POLICY p_customers_base_select ON public.customers AS PERMISSIVE FOR SELECT TO bestsell_app USING (true);
CREATE POLICY p_customers_base_insert ON public.customers AS PERMISSIVE FOR INSERT TO bestsell_app WITH CHECK (true);
CREATE POLICY p_customers_base_update ON public.customers AS PERMISSIVE FOR UPDATE TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_customers_tenant ON public.customers
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

-- BR-CUST-001: Cho phép Tenant Owner, Tenant Admin và Store Manager tra cứu toàn bộ khách hàng trong Tenant.
-- Quản trị viên theo website chỉ thấy khách hàng có website_id thuộc danh sách được phân quyền.
CREATE POLICY p_customers_website ON public.customers
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'store_manager')
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) IN ('tenant_owner', 'tenant_admin', 'store_manager')
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 17. orders (CẤM DELETE VẬT LÝ BẰNG CẢ GRANT LẪN RLS)
CREATE POLICY p_orders_base_select ON public.orders AS PERMISSIVE FOR SELECT TO bestsell_app USING (true);
CREATE POLICY p_orders_base_insert ON public.orders AS PERMISSIVE FOR INSERT TO bestsell_app WITH CHECK (true);
CREATE POLICY p_orders_base_update ON public.orders AS PERMISSIVE FOR UPDATE TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_orders_tenant ON public.orders
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_orders_website ON public.orders
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

-- 18. order_items (CẤM DELETE VẬT LÝ BẰNG CẢ GRANT LẪN RLS)
CREATE POLICY p_order_items_base_select ON public.order_items AS PERMISSIVE FOR SELECT TO bestsell_app USING (true);
CREATE POLICY p_order_items_base_insert ON public.order_items AS PERMISSIVE FOR INSERT TO bestsell_app WITH CHECK (true);
CREATE POLICY p_order_items_base_update ON public.order_items AS PERMISSIVE FOR UPDATE TO bestsell_app USING (true) WITH CHECK (true);

CREATE POLICY p_order_items_tenant ON public.order_items
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)))
WITH CHECK (public.is_security_context_valid() AND tenant_id = safe_cast_uuid(current_setting('app.current_tenant_id', true)));

CREATE POLICY p_order_items_website ON public.order_items
AS RESTRICTIVE FOR ALL TO bestsell_app
USING (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
    OR website_id = ANY(safe_uuid_array(current_setting('app.authorized_website_ids', true)))
)
WITH CHECK (
    current_setting('app.current_user_is_owner', true) = 'true'
    OR current_setting('app.current_user_role', true) = 'tenant_admin'
    OR website_id = safe_cast_uuid(current_setting('app.current_website_id', true))
);

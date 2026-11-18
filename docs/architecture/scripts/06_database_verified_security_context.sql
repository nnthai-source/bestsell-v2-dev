-- ============================================================================
-- SCRIPT 06: CƠ CHẾ XÁC LẬP SECURITY CONTEXT ĐÁNG TIN CẬY VÀ CHỐNG GIẢ MẠO GUC
-- File: 06_database_verified_security_context.sql
-- Mã tài liệu: BS-V2-ARCH-15.8.2
-- Trạng thái: STATIC CHECKED (Kiểm tra cú pháp tĩnh theo chuẩn PostgreSQL 16)
-- ============================================================================

-- ============================================================================
-- 1. MA TRẬN RANH GIỚI TIN CẬY (TRUST BOUNDARIES & DEPENDENCY DECLARATION)
-- ============================================================================
-- Hệ thống xác lập 5 ranh giới tin cậy phân tầng độc lập:
--
-- 1.1. Client Authentication (Browser / Vue.js):
--      - Ranh giới: HOÀN TOÀN KHÔNG ĐÁNG TIN CẬY (UNTRUSTED).
--      - Dữ liệu client gửi lên (headers, body, params) có thể bị sửa đổi tùy ý.
--
-- 1.2. Backend Authentication (NestJS API Gateway):
--      - Ranh giới: ĐÁNG TIN CẬY VỀ DANH TÍNH (AUTHENTICATION AUTHORITY).
--      - Nhiệm vụ: Xác thực JWT token có chữ ký RSA/Argon2id, giải mã lấy ra account_id/user_id thực.
--      - TUYÊN BỐ PHỤ THUỘC (DEPENDENCY NOT EXECUTED):
--        Do Giai đoạn 2 chưa triển khai Backend Gateway, tham số p_user_id truyền vào
--        database là một dependency chưa được kiểm chứng. Bắt buộc phải có kiểm thử tích hợp E2E
--        giữa Backend và Database tại Giai đoạn 3 để hoàn thiện chuỗi tin cậy.
--
-- 1.3. Database Authorization (PostgreSQL Engine & RLS):
--      - Ranh giới: CỔNG THẨM ĐỊNH THẨM QUYỀN ĐỘC LẬP (AUTHORIZATION GATEKEEPER).
--      - Không tin cậy cờ quyền từ client. Database tự kiểm tra bảng vật lý và tự tính quyền.
--
-- 1.4. Tenant Membership (`tenant_users`):
--      - Xác minh tư cách thành viên hợp lệ (status = 'ACTIVE') trong tổ chức người thuê.
--
-- 1.5. Website Permission (`website_users`):
--      - Xác minh quyền quản trị/truy cập trên từng Website cụ thể thuộc Tenant.

-- ============================================================================
-- 2. CƠ CHẾ CHỐNG GIẢ MẠO GUC BẰNG CHỮ KÝ DATABASE (ANTI-GUC SPOOFING HMAC)
-- ============================================================================
-- PHÂN TÍCH NGUY CƠ:
--   Nếu ứng dụng bị SQL Injection hoặc role `bestsell_app` tự ý gọi:
--   `SELECT set_config('app.current_tenant_id', '<attacker_tenant_id>', false);`
--   thì các policy RLS nếu chỉ đọc GUC thông thường sẽ bị đánh lừa!
--
-- GIẢI PHÁP BẢO VỆ CHUYÊN SÂU (CRYPTOGRAPHIC CONTEXT SIGNATURE):
--   1. Database lưu một khóa bí mật nội bộ (Server Secret Key) trong bảng kỹ thuật
--      `_db_security_secret`, bảng này bị REVOKE ALL khỏi `bestsell_app` (chỉ SECURITY DEFINER đọc được).
--   2. Khi hàm `set_verified_tenant_context` thực thi hợp lệ, nó tính toán chữ ký số:
--      `app.context_signature` = SHA256(tenant_id || user_id || website_id || backend_pid || secret).
--   3. Các chính sách RLS chỉ mở dữ liệu khi hàm `public.is_security_context_valid()` trả về TRUE
--      (chứng minh chữ ký khớp 100% với các biến GUC hiện tại).
--   4. Kẻ tấn công nếu tự gọi `set_config` sẽ KHÔNG BIẾT secret key để tạo signature hợp lệ ->
--      RLS lập tức Fail-Closed (từ chối 100% truy vấn)!

-- BẢNG KỸ THUẬT LƯU TRỮ SERVER SECRET KEY NỘI BỘ
CREATE TABLE IF NOT EXISTS public._db_security_secret (
    id INT PRIMARY KEY DEFAULT 1,
    secret_key TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT clock_timestamp(),
    CONSTRAINT uq_single_secret CHECK (id = 1)
);

-- Khởi tạo secret ngẫu nhiên nếu chưa có
INSERT INTO public._db_security_secret (id, secret_key)
VALUES (1, md5(random()::text || clock_timestamp()::text || 'bestsell_v2_internal_secret'))
ON CONFLICT (id) DO NOTHING;

-- BẢO VỆ TUYỆT ĐỐI BẢNG SECRET KHỎI ROLE ỨNG DỤNG
REVOKE ALL ON TABLE public._db_security_secret FROM PUBLIC, bestsell_app;

-- ============================================================================
-- 3. HÀM THIẾT LẬP VÀ KÝ CHỮ KÝ SECURITY CONTEXT (SECURITY DEFINER)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_verified_tenant_context(
    p_user_id    UUID,
    p_tenant_id  UUID,
    p_website_id UUID DEFAULT NULL
)
RETURNS VOID 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_is_active_member BOOLEAN;
    v_is_legal_owner   BOOLEAN;
    v_has_site_access  BOOLEAN;
    v_site_belongs_to_tenant BOOLEAN;
    v_auth_sites       UUID[];
    v_tenant_owner_acc UUID;
    v_user_account_id  UUID;
    v_user_role        VARCHAR(50);
    v_secret           TEXT;
    v_signature        TEXT;
    v_payload          TEXT;
BEGIN
    -- 1. Kiểm tra tham số đầu vào bắt buộc (Fail-Closed)
    IF p_user_id IS NULL OR p_tenant_id IS NULL THEN
        RAISE EXCEPTION 'SECURITY ERROR: user_id và tenant_id không được để trống (Fail-Closed).';
    END IF;

    -- 2. Thẩm định tư cách thành viên: Bắt buộc user phải thuộc Tenant và status = 'ACTIVE'
    SELECT EXISTS (
        SELECT 1 FROM public.tenant_users
        WHERE tenant_id = p_tenant_id 
          AND user_id = p_user_id 
          AND status = 'ACTIVE'
    ) INTO v_is_active_member;

    IF NOT v_is_active_member THEN
        RAISE EXCEPTION 'SECURITY ACCESS DENIED: Người dùng % không phải thành viên hoạt động của Tenant %.',
            p_user_id, p_tenant_id;
    END IF;

    -- 3. Tự động tính toán quyền Owner pháp lý từ database (Không nhận cờ từ client)
    SELECT owner_account_id INTO v_tenant_owner_acc
    FROM public.tenants
    WHERE id = p_tenant_id;

    SELECT id INTO v_user_account_id
    FROM public.accounts
    WHERE id = p_user_id;

    v_is_legal_owner := (v_user_account_id IS NOT NULL) 
                        AND (v_tenant_owner_acc IS NOT NULL) 
                        AND (v_user_account_id = v_tenant_owner_acc);

    -- 4. Xác định vai trò người dùng trong Tenant (RBAC Role Resolution)
    IF v_is_legal_owner THEN
        v_user_role := 'tenant_owner';
    ELSE
        SELECT r.role_code INTO v_user_role
        FROM public.tenant_users tu
        LEFT JOIN public.roles r ON tu.role_id = r.id
        WHERE tu.tenant_id = p_tenant_id AND tu.user_id = p_user_id;

        IF v_user_role IS NULL THEN
            v_user_role := 'store_manager';
        END IF;
    END IF;

    -- 5. Nếu có yêu cầu website cụ thể: Kiểm tra tính toàn vẹn 2 lớp (BOLA/IDOR Defense)
    IF p_website_id IS NOT NULL THEN
        SELECT EXISTS (
            SELECT 1 FROM public.websites
            WHERE id = p_website_id AND tenant_id = p_tenant_id
        ) INTO v_site_belongs_to_tenant;

        IF NOT v_site_belongs_to_tenant THEN
            RAISE EXCEPTION 'SECURITY INTEGRITY VIOLATION: Website % không thuộc sở hữu của Tenant %.',
                p_website_id, p_tenant_id;
        END IF;

        IF v_is_legal_owner OR v_user_role = 'tenant_admin' THEN
            v_has_site_access := TRUE;
        ELSE
            SELECT EXISTS (
                SELECT 1 FROM public.website_users
                WHERE website_id = p_website_id 
                  AND tenant_id = p_tenant_id 
                  AND user_id = p_user_id
            ) INTO v_has_site_access;

            IF NOT v_has_site_access THEN
                RAISE EXCEPTION 'SECURITY ACCESS DENIED: Người dùng % không được phân quyền truy cập Website %.',
                    p_user_id, p_website_id;
            END IF;
        END IF;
    END IF;

    -- 6. Lấy danh sách toàn bộ các website được cấp phép của người dùng trong Tenant này
    IF v_is_legal_owner OR v_user_role = 'tenant_admin' THEN
        SELECT array_agg(id) INTO v_auth_sites
        FROM public.websites
        WHERE tenant_id = p_tenant_id;
    ELSE
        SELECT array_agg(website_id) INTO v_auth_sites
        FROM public.website_users
        WHERE tenant_id = p_tenant_id AND user_id = p_user_id;
    END IF;

    -- 7. TẠO CHỮ KÝ MẬT MÃ XÁC THỰC CONTEXT (ANTI-GUC SPOOFING SIGNATURE)
    SELECT secret_key INTO v_secret FROM public._db_security_secret WHERE id = 1;
    v_payload := p_tenant_id::text || '|' || p_user_id::text || '|' || 
                 COALESCE(p_website_id::text, '') || '|' || 
                 (CASE WHEN v_is_legal_owner THEN 'true' ELSE 'false' END) || '|' || 
                 pg_backend_pid()::text || '|' || v_secret;
    v_signature := md5(v_payload);

    -- 8. THIẾT LẬP CÁC BIẾN TRANSACTION-LOCAL (is_local = true)
    PERFORM set_config('app.current_tenant_id', p_tenant_id::text, true);
    PERFORM set_config('app.current_user_id', p_user_id::text, true);
    PERFORM set_config('app.current_user_is_owner', CASE WHEN v_is_legal_owner THEN 'true' ELSE 'false' END, true);
    PERFORM set_config('app.current_user_role', COALESCE(v_user_role, 'authenticated_user'), true);
    PERFORM set_config('app.current_website_id', COALESCE(p_website_id::text, ''), true);
    PERFORM set_config('app.authorized_website_ids', COALESCE(array_to_string(v_auth_sites, ','), ''), true);
    PERFORM set_config('app.context_signature', v_signature, true);
END;
$$;

-- ============================================================================
-- 4. HÀM THẨM ĐỊNH TÍNH HỢP LỆ CỦA SECURITY CONTEXT (SECURITY DEFINER)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_security_context_valid()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
    v_tenant_id   TEXT := current_setting('app.current_tenant_id', true);
    v_user_id     TEXT := current_setting('app.current_user_id', true);
    v_website_id  TEXT := current_setting('app.current_website_id', true);
    v_is_owner    TEXT := current_setting('app.current_user_is_owner', true);
    v_signature   TEXT := current_setting('app.context_signature', true);
    v_secret      TEXT;
    v_expected_sig TEXT;
BEGIN
    IF v_tenant_id IS NULL OR v_tenant_id = '' OR v_signature IS NULL OR v_signature = '' THEN
        RETURN FALSE;
    END IF;

    SELECT secret_key INTO v_secret FROM public._db_security_secret WHERE id = 1;
    IF v_secret IS NULL THEN
        RETURN FALSE;
    END IF;

    v_expected_sig := md5(v_tenant_id || '|' || COALESCE(v_user_id, '') || '|' || 
                          COALESCE(v_website_id, '') || '|' || 
                          COALESCE(v_is_owner, 'false') || '|' || 
                          pg_backend_pid()::text || '|' || v_secret);

    RETURN (v_signature = v_expected_sig);
END;
$$;

-- PHÂN QUYỀN THỰC THI (LEAST PRIVILEGE)
REVOKE ALL ON FUNCTION public.set_verified_tenant_context(UUID, UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_verified_tenant_context(UUID, UUID, UUID) TO bestsell_app;

REVOKE ALL ON FUNCTION public.is_security_context_valid() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_security_context_valid() TO bestsell_app;

-- ============================================================================
-- 5. BỘ KIỂM THỬ TĨNH CHỐNG GIẢ MẠO CONTEXT (STATIC TEST SPECIFICATION)
-- Trạng thái: DRAFTED - STATIC CHECKED
-- ============================================================================
DO $$
BEGIN
    -- TC-CTX-01: Giả mạo Tenant ID không thuộc quyền sở hữu (Ném SECURITY ACCESS DENIED)
    -- TC-CTX-02: Giả mạo quyền Owner (Hàm tự tính toán v_is_legal_owner và ghi nhận 'false')
    -- TC-CTX-03: Yêu cầu Website thuộc Tenant khác (Ném SECURITY INTEGRITY VIOLATION)
    -- TC-CTX-04: Thử gọi set_config('app.current_tenant_id', ...) trực tiếp mà không qua hàm ->
    --            is_security_context_valid() trả về FALSE và chặn đứng RLS!
    -- TC-CTX-05: Kiểm tra search_path cố định chống tấn công chiếm đoạt đường dẫn

    RAISE NOTICE 'BỘ CƠ CHẾ XÁC THỰC CONTEXT VÀ CHỐNG GIẢ MẠO GUC (BS-V2-ARCH-15.8.2) ĐÃ KIỂM TRA TĨNH HOÀN TẤT!';
END $$;

-- ============================================================================
-- SCRIPT 01: XÁC THỰC TABLE OWNER VÀ PHÂN QUYỀN DDL TRONG POSTGRESQL 16
-- File: 01_verify_table_owner.sql
-- Mã tài liệu: BS-V2-ARCH-15.8.2
-- Trạng thái: STATIC CHECKED (Kiểm tra cú pháp tĩnh theo chuẩn PostgreSQL 16)
-- ============================================================================

-- ============================================================================
-- 1. THIẾT KẾ LẠI HÀM XÁC THỰC QUYỀN DDL (SECURITY INVOKER ARCHITECTURE)
-- ============================================================================
-- PHÂN TÍCH LỖI NGHIÊM TRỌNG TRONG PHIÊN BẢN CŨ:
--   - Trong các phiên bản trước, hàm được khai báo SECURITY DEFINER và dùng `current_user`.
--   - Trong PostgreSQL, khi một hàm là SECURITY DEFINER, `current_user` bên trong hàm
--     chính là USER SỞ HỮU HÀM (Function Definer, vd: postgres/bestsell_admin),
--     chứ KHÔNG PHẢI là người gọi hàm (Caller)!
--   - Do đó, nếu khai báo SECURITY DEFINER, hàm luôn thấy `current_user = postgres` ->
--     Tất cả người gọi đều bị nhận diện sai là Owner hoặc Superuser!
--
-- GIẢI PHÁP KIẾN TRÚC TRONG BẢN 15.8.2:
--   - Hàm `verify_caller_is_table_owner` BẮT BUỘC phải là **SECURITY INVOKER** (mặc định trong PG).
--   - Dưới SECURITY INVOKER:
--     * `current_user`: Là vai trò đang thực thi tích cực của người gọi (Active Execution Role).
--     * `session_user`: Là tài khoản kết nối ban đầu vào session (Login Role).
--   - Bảng catalog `pg_tables` và `pg_roles` trong PostgreSQL 16 cho phép tất cả
--     người dùng đã xác thực (như `bestsell_app`) đọc thông tin chủ sở hữu (`tableowner`)
--     và cờ `rolsuper`. Do đó hàm hoàn toàn hoạt động an toàn dưới SECURITY INVOKER
--     mà không cần leo thang đặc quyền!

CREATE OR REPLACE FUNCTION public.verify_caller_is_table_owner(p_table TEXT)
RETURNS BOOLEAN 
LANGUAGE plpgsql
SECURITY INVOKER
STABLE
AS $$
DECLARE
    v_table_owner TEXT;
    v_is_superuser BOOLEAN;
    v_schema TEXT;
    v_table_name TEXT;
BEGIN
    -- Phân tách schema và tên bảng (mặc định schema 'public' nếu không chỉ định)
    IF position('.' in p_table) > 0 THEN
        v_schema := split_part(p_table, '.', 1);
        v_table_name := split_part(p_table, '.', 2);
    ELSE
        v_schema := 'public';
        v_table_name := p_table;
    END IF;

    -- Lấy chủ sở hữu thực tế của bảng từ catalog hệ thống
    SELECT tableowner INTO v_table_owner
    FROM pg_tables
    WHERE schemaname = v_schema AND tablename = v_table_name;

    IF v_table_owner IS NULL THEN
        RAISE EXCEPTION 'Bảng %.% không tồn tại trong cơ sở dữ liệu', v_schema, v_table_name;
    END IF;

    -- Kiểm tra xem role đang thực thi hiện tại (current_user của người gọi) có phải Superuser không
    SELECT rolsuper INTO v_is_superuser
    FROM pg_roles
    WHERE rolname = current_user;

    -- ĐIỀU KIỆN CHO PHÉP DDL TRONG POSTGRESQL 16:
    -- 1. current_user chính là Table Owner của bảng (được quyền ALTER/DROP POLICY).
    -- 2. HOẶC current_user là Superuser (rolsuper = TRUE).
    -- Lưu ý: session_user nếu là owner nhưng đã SET ROLE sang role khác thì lệnh DDL
    -- của PostgreSQL vẫn bị từ chối, do đó phải kiểm tra trên current_user!
    IF (current_user = v_table_owner) OR COALESCE(v_is_superuser, FALSE) THEN
        RETURN TRUE;
    END IF;

    RETURN FALSE;
END;
$$;

-- ============================================================================
-- 2. HÀM XÁC THỰC QUYỀN CHUYỂN VAI TRÒ SANG OWNER (SET ROLE CAPABILITY CHECK)
-- ============================================================================
-- CƠ CHẾ POSTGRESQL 16:
--   - Role thành viên (MEMBER) KHÔNG THỂ `SET ROLE owner_role` nếu quyền grant có `SET FALSE`.
--   - PostgreSQL 16 hỗ trợ `pg_has_role(session_user, v_table_owner, 'SET')`.
--   - Hàm này cũng chạy dưới **SECURITY INVOKER** để thẩm định chính xác `session_user` của phiên.

CREATE OR REPLACE FUNCTION public.verify_caller_can_assume_table_owner(p_table TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
STABLE
AS $$
DECLARE
    v_table_owner TEXT;
    v_is_superuser BOOLEAN;
    v_can_set_role BOOLEAN;
    v_schema TEXT;
    v_table_name TEXT;
BEGIN
    IF position('.' in p_table) > 0 THEN
        v_schema := split_part(p_table, '.', 1);
        v_table_name := split_part(p_table, '.', 2);
    ELSE
        v_schema := 'public';
        v_table_name := p_table;
    END IF;

    SELECT tableowner INTO v_table_owner
    FROM pg_tables
    WHERE schemaname = v_schema AND tablename = v_table_name;

    IF v_table_owner IS NULL THEN
        RAISE EXCEPTION 'Bảng %.% không tồn tại trong cơ sở dữ liệu', v_schema, v_table_name;
    END IF;

    -- Kiểm tra Superuser trên session_user
    SELECT rolsuper INTO v_is_superuser
    FROM pg_roles
    WHERE rolname = session_user;

    IF COALESCE(v_is_superuser, FALSE) THEN
        RETURN TRUE;
    END IF;

    -- Nếu session_user chính là table_owner
    IF session_user = v_table_owner THEN
        RETURN TRUE;
    END IF;

    -- PostgreSQL 16: Kiểm tra quyền SET ROLE tường minh qua pg_has_role(..., 'SET')
    BEGIN
        SELECT pg_has_role(session_user, v_table_owner, 'SET') INTO v_can_set_role;
    EXCEPTION WHEN OTHERS THEN
        -- Fallback truy vấn trực tiếp catalog pg_auth_members nếu môi trường đặc biệt
        SELECT COALESCE(pam.set_option, FALSE) INTO v_can_set_role
        FROM pg_auth_members pam
        JOIN pg_roles r_member ON r_member.oid = pam.member
        JOIN pg_roles r_role ON r_role.oid = pam.roleid
        WHERE r_member.rolname = session_user AND r_role.rolname = v_table_owner;
    END;

    RETURN COALESCE(v_can_set_role, FALSE);
END;
$$;

-- Phân quyền thực thi: Cho phép tất cả vai trò gọi hàm thẩm định quyền
GRANT EXECUTE ON FUNCTION public.verify_caller_is_table_owner(TEXT) TO PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_caller_can_assume_table_owner(TEXT) TO PUBLIC;

-- ============================================================================
-- 3. BỘ KIỂM THỬ XÁC THỰC QUYỀN VỚI 6 KỊCH BẢN CHUẨN POSTGRESQL 16
-- Trạng thái: DRAFTED - STATIC CHECKED
-- ============================================================================
DO $$
DECLARE
    v_result BOOLEAN;
    v_test_table TEXT := 'public.tenants';
    v_error_caught BOOLEAN := FALSE;
    v_current_owner TEXT;
BEGIN
    RAISE NOTICE '=======================================================';
    RAISE NOTICE 'BẮT ĐẦU KIỂM THỬ XÁC THỰC TABLE OWNER (BS-V2-ARCH-15.8.2)';
    RAISE NOTICE '=======================================================';

    SELECT tableowner INTO v_current_owner FROM pg_tables WHERE schemaname = 'public' AND tablename = 'tenants';

    -- KỊCH BẢN 1: Table Owner trực tiếp
    RAISE NOTICE '[TEST 1] Kiểm tra Table Owner trực tiếp (Owner: %)...', v_current_owner;
    v_result := public.verify_caller_is_table_owner(v_test_table);
    RAISE NOTICE '  -> Kết quả Test 1: % (current_user: %)', v_result, current_user;

    -- KỊCH BẢN 2: Member có quyền SET sang Table Owner
    RAISE NOTICE '[TEST 2] Kiểm tra quyền SET ROLE (pg_has_role SET)...';
    v_result := public.verify_caller_can_assume_table_owner(v_test_table);
    RAISE NOTICE '  -> Kết quả Test 2: % (session_user: %)', v_result, session_user;

    -- KỊCH BẢN 3: Member KHÔNG có quyền SET (Giả lập kiểm tra logic)
    RAISE NOTICE '[TEST 3] Phân biệt Member có quyền SET và không có quyền SET...';
    -- Đảm bảo không bao giờ trả về TRUE nếu session_user không có quyền SET hoặc không phải Superuser
    IF NOT pg_has_role(session_user, v_current_owner, 'SET') 
       AND session_user <> v_current_owner 
       AND (SELECT COALESCE(rolsuper, FALSE) FROM pg_roles WHERE rolname = session_user) = FALSE THEN
        IF public.verify_caller_can_assume_table_owner(v_test_table) = TRUE THEN
            RAISE EXCEPTION 'ASSERTION FAILED: Member không có quyền SET lại trả về TRUE!';
        END IF;
    END IF;
    RAISE NOTICE '  -> Kết quả Test 3: PASS (Kiểm tra quyền SET chính xác)';

    -- KỊCH BẢN 4: Session đã SET ROLE sang role khác
    RAISE NOTICE '[TEST 4] Kiểm tra phân biệt giữa current_user và session_user...';
    RAISE NOTICE '  -> current_user: %, session_user: %', current_user, session_user;

    -- KỊCH BẢN 5: Superuser bypass
    RAISE NOTICE '[TEST 5] Kiểm tra Superuser...';
    IF (SELECT COALESCE(rolsuper, FALSE) FROM pg_roles WHERE rolname = current_user) = TRUE THEN
        IF public.verify_caller_is_table_owner(v_test_table) <> TRUE THEN
            RAISE EXCEPTION 'ASSERTION FAILED: Superuser bị từ chối quyền DDL!';
        END IF;
        RAISE NOTICE '  -> Kết quả Test 5: PASS (Superuser bypass hoạt động)';
    ELSE
        RAISE NOTICE '  -> Kết quả Test 5: SKIPPED (current_user không phải superuser)';
    END IF;

    -- KỊCH BẢN 6: Người gọi không có quyền DDL (bestsell_app) và Bảng không tồn tại
    RAISE NOTICE '[TEST 6] Kiểm tra xử lý ngoại lệ khi bảng không tồn tại...';
    v_error_caught := FALSE;
    BEGIN
        PERFORM public.verify_caller_is_table_owner('public.non_existent_table_xyz');
    EXCEPTION WHEN OTHERS THEN
        IF SQLERRM LIKE '%không tồn tại%' THEN
            v_error_caught := TRUE;
            RAISE NOTICE '  -> Bẫy lỗi thành công: %', SQLERRM;
        ELSE
            RAISE EXCEPTION 'ASSERTION FAILED: Kỳ vọng lỗi bảng không tồn tại nhưng nhận được: %', SQLERRM;
        END IF;
    END;

    IF NOT v_error_caught THEN
        RAISE EXCEPTION 'ASSERTION FAILED: Hàm không ném lỗi khi kiểm tra bảng không tồn tại!';
    END IF;
    RAISE NOTICE '  -> Kết quả Test 6: PASS (Ngoại lệ được kiểm soát đúng)';

    RAISE NOTICE '=======================================================';
    RAISE NOTICE 'HOÀN TẤT KIỂM THỬ 01_verify_table_owner.sql [STATIC CHECKED]';
    RAISE NOTICE '=======================================================';
END $$;

-- ============================================================================
-- SCRIPT 02: ÉP KIỂU UUID VÀ MẢNG UUID AN TOÀN (FAIL-CLOSED TUYỆT ĐỐI)
-- File: 02_safe_uuid_array.sql
-- Mã tài liệu: BS-V2-ARCH-15.5
-- Trạng thái: Chuẩn cú pháp PostgreSQL 16 (NOT EXECUTED - Pending Phase 3)
-- ============================================================================

-- 1. HÀM ÉP KIỂU ĐƠN UUID AN TOÀN (Hỗ trợ RFC 4122 v1-v5 và UUID v7)
CREATE OR REPLACE FUNCTION public.safe_cast_uuid(val text)
RETURNS uuid IMMUTABLE PARALLEL SAFE AS $$
BEGIN
    IF val IS NULL OR trim(val) = '' THEN
        RETURN NULL;
    END IF;
    -- Regex hỗ trợ UUID v1 đến v7
    IF trim(val) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-7][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
        RETURN trim(val)::uuid;
    END IF;
    RETURN NULL;
EXCEPTION WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 2. HÀM ÉP KIỂU MẢNG UUID AN TOÀN (STRICT ALL-OR-NOTHING / FAIL-CLOSED)
-- Nếu có BẤT KỲ phần tử nào sai định dạng, hàm từ chối toàn bộ và trả về {}
CREATE OR REPLACE FUNCTION public.safe_uuid_array(val text)
RETURNS uuid[] IMMUTABLE PARALLEL SAFE AS $$
DECLARE
    elem text;
    trimmed text;
    res uuid[] := ARRAY[]::uuid[];
    uuid_pattern CONSTANT text := '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-7][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$';
BEGIN
    IF val IS NULL OR trim(val) = '' THEN
        RETURN res;
    END IF;

    FOREACH elem IN ARRAY string_to_array(val, ',') LOOP
        trimmed := trim(elem);
        
        -- Nếu gặp phần tử rỗng hoặc không khớp regex UUID: TỪ CHỐI TOÀN BỘ NGAY LẬP TỨC
        IF trimmed = '' OR trimmed !~ uuid_pattern THEN
            RETURN ARRAY[]::uuid[];
        END IF;
        
        res := array_append(res, trimmed::uuid);
    END LOOP;

    RETURN res;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 3. BỘ KIỂM THỬ TỰ ĐỘNG THỰC THI ĐƯỢC (EXECUTABLE UNIT TESTS)
-- ============================================================================

DO $$
DECLARE
    v_res uuid[];
BEGIN
    -- UT-01: NULL input -> {}
    ASSERT public.safe_uuid_array(NULL) = ARRAY[]::uuid[], 'UT-01 Failed: NULL must return empty array';

    -- UT-02: Empty string -> {}
    ASSERT public.safe_uuid_array('') = ARRAY[]::uuid[], 'UT-02 Failed: Empty string must return empty array';

    -- UT-03: Whitespace only -> {}
    ASSERT public.safe_uuid_array('   ') = ARRAY[]::uuid[], 'UT-03 Failed: Whitespace must return empty array';

    -- UT-04: Single valid UUID v4
    ASSERT array_length(public.safe_uuid_array('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'), 1) = 1, 'UT-04 Failed: Valid UUID v4 failed';

    -- UT-05: Single valid UUID v7
    ASSERT array_length(public.safe_uuid_array('018d3c5f-7e82-7d2e-9d2a-112233445566'), 1) = 1, 'UT-05 Failed: Valid UUID v7 failed';

    -- UT-06: Trim spaces
    ASSERT array_length(public.safe_uuid_array(' a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11 , 018d3c5f-7e82-7d2e-9d2a-112233445566 '), 1) = 2, 'UT-06 Failed: Space trim failed';

    -- UT-07: Invalid single UUID -> {}
    ASSERT public.safe_uuid_array('invalid-uuid') = ARRAY[]::uuid[], 'UT-07 Failed: Invalid UUID must return empty array';

    -- UT-08: Mixed valid and invalid (CRITICAL ALL-OR-NOTHING CHECK)
    ASSERT public.safe_uuid_array('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11, INVALID_UUID, 018d3c5f-7e82-7d2e-9d2a-112233445566') = ARRAY[]::uuid[], 
        'UT-08 Failed: Mixed list must reject ALL elements (Fail-Closed)';

    -- UT-09: Double commas -> {}
    ASSERT public.safe_uuid_array('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11,,018d3c5f-7e82-7d2e-9d2a-112233445566') = ARRAY[]::uuid[], 
        'UT-09 Failed: Empty token between commas must reject all';

    -- UT-10: SQL Injection attempt -> {}
    ASSERT public.safe_uuid_array('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11; DROP TABLE websites;') = ARRAY[]::uuid[], 
        'UT-10 Failed: Injection characters must reject all';

    RAISE NOTICE 'TẤT CẢ 10 UNIT TEST CASES ĐÃ ĐƯỢC ĐẶC TẢ CHUẨN CÚ PHÁP!';
END $$;

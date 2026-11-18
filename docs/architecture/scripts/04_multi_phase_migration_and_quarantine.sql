-- ============================================================================
-- SCRIPT 04: QUY TRÌNH MIGRATION ĐA PHA, ADVISORY LOCK, BATCHING VÀ ROLLBACK TOÀN DIỆN
-- File: 04_multi_phase_migration_and_quarantine.sql
-- Mã tài liệu: BS-V2-ARCH-15.8.2
-- Trạng thái: STATIC CHECKED (Kiểm tra cú pháp tĩnh theo chuẩn PostgreSQL 16)
-- ============================================================================

-- BÁO CÁO PHẠM VI CÁC ĐỐI TƯỢNG KỸ THUẬT:
--   1. Bảng `_migration_execution_log` (Ghi nhận phiên và trạng thái)
--   2. Bảng `_migration_orphan_quarantine` (Cách ly dữ liệu sai lệch)
--   3. Bảng `_migration_data_mutations` (Ghi nhận mọi biến động INSERT/UPDATE/DELETE phục vụ bảo vệ Rollback)
--   ĐÂY LÀ CÁC ĐỐI TƯỢNG HỖ TRỢ KỸ THUẬT MIGRATION, KHÔNG PHẢI BẢNG NGHIỆP VỤ SAAS.

-- BẢNG KỸ THUẬT 1: THEO DÕI LỊCH SỬ THỰC THI MIGRATION
CREATE TABLE IF NOT EXISTS public._migration_execution_log (
    id BIGSERIAL PRIMARY KEY,
    migration_id VARCHAR(100) NOT NULL UNIQUE,
    started_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    completed_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'RUNNING', -- 'RUNNING', 'COMPLETED', 'FAILED', 'ROLLED_BACK'
    holding_pid INTEGER,                           -- PID của backend đang giữ khóa
    baseline_variants_count BIGINT DEFAULT 0,
    processed_items_count BIGINT DEFAULT 0,
    processed_variants_count BIGINT DEFAULT 0,
    quarantined_count BIGINT DEFAULT 0,
    maintenance_mode_active BOOLEAN DEFAULT FALSE, -- Cờ cổng bảo trì / kiểm soát ghi
    notes TEXT
);

-- BẢNG KỸ THUẬT 2: BẢNG CÁCH LY BẢN GHI MỒ CÔI VÀ SAI LỆCH QUAN HỆ
CREATE TABLE IF NOT EXISTS public._migration_orphan_quarantine (
    id BIGSERIAL PRIMARY KEY,
    migration_id VARCHAR(100) NOT NULL,
    table_name VARCHAR(50) NOT NULL,
    record_id UUID NOT NULL,
    parent_id UUID,
    violation_type VARCHAR(50) NOT NULL, -- 'ORPHAN', 'TENANT_MISMATCH', 'WEBSITE_MISMATCH', 'PARENT_NOT_FOUND'
    full_row_data JSONB NOT NULL,
    quarantined_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    resolved_at TIMESTAMPTZ,
    resolution_notes TEXT,
    CONSTRAINT uq_quarantine_mig_rec UNIQUE (migration_id, table_name, record_id, violation_type)
);

CREATE INDEX IF NOT EXISTS idx_quarantine_mig_resolved 
ON public._migration_orphan_quarantine(migration_id, resolved_at);

-- BẢNG KỸ THUẬT 3: GHI NHẬN BIẾN ĐỘNG DỮ LIỆU SAU MIGRATION (CHANGE CAPTURE AUDIT)
-- Dùng để phát hiện triệt để mọi thao tác INSERT, UPDATE, DELETE trên order_items & product_variants
CREATE TABLE IF NOT EXISTS public._migration_data_mutations (
    id BIGSERIAL PRIMARY KEY,
    migration_id VARCHAR(100) NOT NULL,
    table_name VARCHAR(50) NOT NULL,
    operation VARCHAR(10) NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    record_id UUID NOT NULL,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX IF NOT EXISTS idx_mutations_mig ON public._migration_data_mutations(migration_id);

-- ============================================================================
-- 1. THỦ TỤC XỬ LÝ KHÓA ADVISORY VÀ PHỤC HỒI TIẾN TRÌNH BỎ DỞ
-- ============================================================================
-- PHÂN TÍCH POSTGRESQL 16:
--   Session-level Advisory Lock thuộc sở hữu của session tạo ra nó.
--   Một session khác KHÔNG THỂ gọi pg_advisory_unlock() để giải phóng khóa của session trước!
--   Giải pháp thực tế duy nhất trong PostgreSQL: Tìm backend PID đang giữ khóa và gọi
--   pg_terminate_backend(pid). Khi backend bị ngắt, PostgreSQL tự động giải phóng khóa.

CREATE OR REPLACE PROCEDURE public.admin_terminate_abandoned_migration_session()
LANGUAGE plpgsql AS $$
DECLARE
    v_target_lock_id BIGINT := hashtext('bestsell_v2_migration_lock');
    v_holding_pid INTEGER;
    r RECORD;
BEGIN
    FOR r IN
        SELECT pid, mode, granted
        FROM pg_locks
        WHERE locktype = 'advisory'
          AND ((classid::bigint << 32) | objid::bigint) = v_target_lock_id
          AND pid <> pg_backend_pid()
    LOOP
        RAISE NOTICE 'Phát hiện session bỏ dở (PID: %) đang giữ advisory lock. Đang cưỡng chế chấm dứt session...', r.pid;
        PERFORM pg_terminate_backend(r.pid);
    END LOOP;
    
    -- Mở khóa trên chính session hiện tại nếu có
    PERFORM pg_advisory_unlock_all();
    RAISE NOTICE 'Đã dọn dẹp toàn bộ advisory lock tồn đọng cho migration.';
END;
$$;

-- ============================================================================
-- 2. TRIGGER FUNCTION GHI NHẬN BIẾN ĐỘNG DỮ LIỆU (AUDIT CHANGE GATE)
-- Vòng đời: Được tạo khi bắt đầu migration, kiểm soát ghi sau khi hoàn tất.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.fn_track_migration_mutations()
RETURNS TRIGGER 
LANGUAGE plpgsql AS $$
DECLARE
    v_active_mig VARCHAR(100);
BEGIN
    SELECT migration_id INTO v_active_mig
    FROM public._migration_execution_log
    WHERE status IN ('RUNNING', 'COMPLETED')
    ORDER BY id DESC LIMIT 1;

    IF v_active_mig IS NOT NULL THEN
        INSERT INTO public._migration_data_mutations (migration_id, table_name, operation, record_id)
        VALUES (
            v_active_mig, 
            TG_TABLE_NAME, 
            TG_OP, 
            CASE WHEN TG_OP = 'DELETE' THEN OLD.id ELSE NEW.id END
        );
    END IF;

    RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END;
$$;

-- ============================================================================
-- 3. HÀM PHỤ TRỢ KIỂM TRA CHUYÊN SÂU RÀNG BUỘC (DEEP CATALOG CONSTRAINT CHECK)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.check_composite_unique_exists(
    p_table TEXT,
    p_col1 TEXT,
    p_col2 TEXT
)
RETURNS BOOLEAN 
LANGUAGE plpgsql AS $$
DECLARE
    v_table_oid OID := p_table::regclass;
    v_col1_attnum INT2;
    v_col2_attnum INT2;
    v_exists BOOLEAN := FALSE;
BEGIN
    SELECT attnum INTO v_col1_attnum FROM pg_attribute WHERE attrelid = v_table_oid AND attname = p_col1;
    SELECT attnum INTO v_col2_attnum FROM pg_attribute WHERE attrelid = v_table_oid AND attname = p_col2;

    SELECT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = v_table_oid
          AND contype = 'u'
          AND conkey = ARRAY[v_col1_attnum, v_col2_attnum]
    ) INTO v_exists;

    RETURN v_exists;
END;
$$;

CREATE OR REPLACE FUNCTION public.check_composite_fk_exists(
    p_table TEXT,
    p_parent_table TEXT,
    p_col1 TEXT,
    p_col2 TEXT,
    p_parent_col1 TEXT,
    p_parent_col2 TEXT
)
RETURNS BOOLEAN 
LANGUAGE plpgsql AS $$
DECLARE
    v_table_oid OID := p_table::regclass;
    v_parent_oid OID := p_parent_table::regclass;
    v_c1 INT2; v_c2 INT2;
    v_pc1 INT2; v_pc2 INT2;
    v_exists BOOLEAN := FALSE;
BEGIN
    SELECT attnum INTO v_c1 FROM pg_attribute WHERE attrelid = v_table_oid AND attname = p_col1;
    SELECT attnum INTO v_c2 FROM pg_attribute WHERE attrelid = v_table_oid AND attname = p_col2;
    SELECT attnum INTO v_pc1 FROM pg_attribute WHERE attrelid = v_parent_oid AND attname = p_parent_col1;
    SELECT attnum INTO v_pc2 FROM pg_attribute WHERE attrelid = v_parent_oid AND attname = p_parent_col2;

    SELECT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = v_table_oid
          AND confrelid = v_parent_oid
          AND contype = 'f'
          AND conkey = ARRAY[v_c1, v_c2]
          AND confkey = ARRAY[v_pc1, v_pc2]
    ) INTO v_exists;

    RETURN v_exists;
END;
$$;

-- ============================================================================
-- 4. THỦ TỤC THỰC THI MIGRATION ĐA PHA
-- BẮT BUỘC CHẠY Ở CHẾ ĐỘ AUTOCOMMIT (NGOÀI BEGIN...COMMIT)
-- ============================================================================
CREATE OR REPLACE PROCEDURE public.execute_safe_website_id_migration(p_migration_id VARCHAR)
LANGUAGE plpgsql AS $$
DECLARE
    v_lock_acquired BOOLEAN;
    v_batch_rows BIGINT := 0;
    v_null_items BIGINT;
    v_null_variants BIGINT;
    v_unresolved_quarantine BIGINT;
    v_current_status VARCHAR(20);
    v_total_items_processed BIGINT := 0;
    v_total_variants_processed BIGINT := 0;
    v_total_variants_snapshot BIGINT := 0;
BEGIN
    -- 1. THIẾT LẬP ADVISORY LOCK
    SELECT pg_try_advisory_lock(hashtext('bestsell_v2_migration_lock')) INTO v_lock_acquired;
    IF NOT v_lock_acquired THEN
        RAISE EXCEPTION 'MIGRATION CONCURRENCY CONFLICT: Một tiến trình migration hoặc rollback khác đang chạy song song!';
    END IF;

    -- 2. KIỂM TRA IDEMPOTENCY
    SELECT status INTO v_current_status 
    FROM public._migration_execution_log 
    WHERE migration_id = p_migration_id;

    IF v_current_status = 'COMPLETED' THEN
        PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
        RAISE NOTICE 'Migration % đã ở trạng thái COMPLETED. Bỏ qua.', p_migration_id;
        RETURN;
    END IF;

    -- Ghi nhận phiên migration và PID
    INSERT INTO public._migration_execution_log (migration_id, started_at, status, holding_pid, maintenance_mode_active)
    VALUES (p_migration_id, clock_timestamp(), 'RUNNING', pg_backend_pid(), TRUE)
    ON CONFLICT (migration_id) DO UPDATE SET started_at = clock_timestamp(), status = 'RUNNING', holding_pid = pg_backend_pid(), maintenance_mode_active = TRUE;

    SET lock_timeout = '2s';

    -- PHA 0: KIỂM TRA CHUYÊN SÂU VÀ THIẾT LẬP UNIQUE TRÊN BẢNG CHA (NẾU CHƯA CÓ)
    IF NOT public.check_composite_unique_exists('public.websites', 'id', 'tenant_id') THEN
        ALTER TABLE public.websites ADD CONSTRAINT uq_websites_id_tenant UNIQUE (id, tenant_id);
    END IF;

    IF NOT public.check_composite_unique_exists('public.orders', 'id', 'tenant_id') THEN
        ALTER TABLE public.orders ADD CONSTRAINT uq_orders_id_tenant UNIQUE (id, tenant_id);
    END IF;

    IF NOT public.check_composite_unique_exists('public.products', 'id', 'tenant_id') THEN
        ALTER TABLE public.products ADD CONSTRAINT uq_products_id_tenant UNIQUE (id, tenant_id);
    END IF;

    -- PHA 1: THÊM CỘT NULLABLE (KHÔNG THÊM BẤT KỲ CỘT NGHIỆP VỤ BẤT HỢP LỆ NÀO)
    ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS website_id UUID;
    ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS website_id UUID;

    -- THIẾT LẬP TRIGGER BẢO VỆ GHI NHẬN BIẾN ĐỘNG TRONG SUỐT TIẾN TRÌNH
    DROP TRIGGER IF EXISTS trg_track_mutations_order_items ON public.order_items;
    CREATE TRIGGER trg_track_mutations_order_items
    AFTER INSERT OR UPDATE OR DELETE ON public.order_items
    FOR EACH ROW EXECUTE FUNCTION public.fn_track_migration_mutations();

    DROP TRIGGER IF EXISTS trg_track_mutations_product_variants ON public.product_variants;
    CREATE TRIGGER trg_track_mutations_product_variants
    AFTER INSERT OR UPDATE OR DELETE ON public.product_variants
    FOR EACH ROW EXECUTE FUNCTION public.fn_track_migration_mutations();

    -- PHA 2: TIỀN XỬ LÝ & CÁCH LY BẢN GHI MỒ CÔI
    INSERT INTO public._migration_orphan_quarantine (migration_id, table_name, record_id, parent_id, violation_type, full_row_data)
    SELECT p_migration_id, 'order_items', oi.id, oi.order_id, 
           CASE WHEN oi.order_id IS NULL THEN 'ORPHAN' 
                WHEN o.id IS NULL THEN 'PARENT_NOT_FOUND' 
                ELSE 'WEBSITE_MISMATCH' END, 
           to_jsonb(oi)
    FROM public.order_items oi
    LEFT JOIN public.orders o ON oi.order_id = o.id
    WHERE o.id IS NULL OR o.website_id IS NULL
    ON CONFLICT (migration_id, table_name, record_id, violation_type) 
    DO UPDATE SET full_row_data = EXCLUDED.full_row_data, quarantined_at = clock_timestamp();

    INSERT INTO public._migration_orphan_quarantine (migration_id, table_name, record_id, parent_id, violation_type, full_row_data)
    SELECT p_migration_id, 'product_variants', pv.id, pv.product_id, 
           CASE WHEN pv.product_id IS NULL THEN 'ORPHAN' 
                WHEN p.id IS NULL THEN 'PARENT_NOT_FOUND' 
                ELSE 'WEBSITE_MISMATCH' END, 
           to_jsonb(pv)
    FROM public.product_variants pv
    LEFT JOIN public.products p ON pv.product_id = p.id
    WHERE p.id IS NULL OR p.website_id IS NULL
    ON CONFLICT (migration_id, table_name, record_id, violation_type) 
    DO UPDATE SET full_row_data = EXCLUDED.full_row_data, quarantined_at = clock_timestamp();

    -- PHA 3: BACKFILL DỮ LIỆU THỰC SỰ THEO BATCH (CÓ COMMIT GIẢI PHÓNG KHÓA)
    -- 3.1. order_items
    LOOP
        WITH batch AS (
            SELECT oi.id, o.website_id AS new_site_id
            FROM public.order_items oi
            JOIN public.orders o ON oi.order_id = o.id
            WHERE oi.website_id IS NULL AND o.website_id IS NOT NULL
            LIMIT 5000
        )
        UPDATE public.order_items target
        SET website_id = batch.new_site_id
        FROM batch
        WHERE target.id = batch.id;

        GET DIAGNOSTICS v_batch_rows = ROW_COUNT;
        v_total_items_processed := v_total_items_processed + v_batch_rows;
        EXIT WHEN v_batch_rows = 0;
        COMMIT;
    END LOOP;

    -- 3.2. product_variants
    LOOP
        WITH batch AS (
            SELECT pv.id, p.website_id AS new_site_id
            FROM public.product_variants pv
            JOIN public.products p ON pv.product_id = p.id
            WHERE pv.website_id IS NULL AND p.website_id IS NOT NULL
            LIMIT 5000
        )
        UPDATE public.product_variants target
        SET website_id = batch.new_site_id
        FROM batch
        WHERE target.id = batch.id;

        GET DIAGNOSTICS v_batch_rows = ROW_COUNT;
        v_total_variants_processed := v_total_variants_processed + v_batch_rows;
        EXIT WHEN v_batch_rows = 0;
        COMMIT;
    END LOOP;

    -- PHA 4: ĐỐI SOÁT TENANT MISMATCH (IS DISTINCT FROM)
    INSERT INTO public._migration_orphan_quarantine (migration_id, table_name, record_id, parent_id, violation_type, full_row_data)
    SELECT p_migration_id, 'order_items', oi.id, oi.order_id, 'TENANT_MISMATCH', to_jsonb(oi)
    FROM public.order_items oi
    JOIN public.orders o ON oi.order_id = o.id
    WHERE oi.tenant_id IS DISTINCT FROM o.tenant_id
    ON CONFLICT (migration_id, table_name, record_id, violation_type) 
    DO UPDATE SET full_row_data = EXCLUDED.full_row_data, quarantined_at = clock_timestamp();

    INSERT INTO public._migration_orphan_quarantine (migration_id, table_name, record_id, parent_id, violation_type, full_row_data)
    SELECT p_migration_id, 'product_variants', pv.id, pv.product_id, 'TENANT_MISMATCH', to_jsonb(pv)
    FROM public.product_variants pv
    JOIN public.products p ON pv.product_id = p.id
    WHERE pv.tenant_id IS DISTINCT FROM p.tenant_id
    ON CONFLICT (migration_id, table_name, record_id, violation_type) 
    DO UPDATE SET full_row_data = EXCLUDED.full_row_data, quarantined_at = clock_timestamp();

    -- ĐIỀU KIỆN DỪNG NGHIÊM NGẶT (STRICT HALT CONDITION)
    SELECT count(*) INTO v_null_items FROM public.order_items WHERE website_id IS NULL;
    SELECT count(*) INTO v_null_variants FROM public.product_variants WHERE website_id IS NULL;
    SELECT count(*) INTO v_unresolved_quarantine FROM public._migration_orphan_quarantine 
    WHERE migration_id = p_migration_id AND resolved_at IS NULL;

    IF v_null_items > 0 OR v_null_variants > 0 OR v_unresolved_quarantine > 0 THEN
        UPDATE public._migration_execution_log 
        SET status = 'FAILED', notes = format('Halt: %s items NULL, %s variants NULL, %s quarantine', v_null_items, v_null_variants, v_unresolved_quarantine)
        WHERE migration_id = p_migration_id;
        PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
        RAISE EXCEPTION 'MIGRATION BỊ HỦY BỎ: Phát hiện % items NULL, % variants NULL và % bản ghi cách ly chưa xử lý.',
            v_null_items, v_null_variants, v_unresolved_quarantine;
    END IF;

    -- PHA 5: THIẾT LẬP ĐỦ 4 COMPOSITE FOREIGN KEYS (KIỂM TRA CHUYÊN SÂU TRÁNH TẠO TRÙNG)
    IF NOT public.check_composite_fk_exists('public.order_items', 'public.websites', 'website_id', 'tenant_id', 'id', 'tenant_id') THEN
        ALTER TABLE public.order_items ADD CONSTRAINT fk_order_items_website_tenant
            FOREIGN KEY (website_id, tenant_id) REFERENCES public.websites(id, tenant_id)
            ON DELETE RESTRICT NOT VALID;
        ALTER TABLE public.order_items VALIDATE CONSTRAINT fk_order_items_website_tenant;
    END IF;

    IF NOT public.check_composite_fk_exists('public.order_items', 'public.orders', 'order_id', 'tenant_id', 'id', 'tenant_id') THEN
        ALTER TABLE public.order_items ADD CONSTRAINT fk_order_items_order_tenant
            FOREIGN KEY (order_id, tenant_id) REFERENCES public.orders(id, tenant_id)
            ON DELETE RESTRICT NOT VALID;
        ALTER TABLE public.order_items VALIDATE CONSTRAINT fk_order_items_order_tenant;
    END IF;

    IF NOT public.check_composite_fk_exists('public.product_variants', 'public.websites', 'website_id', 'tenant_id', 'id', 'tenant_id') THEN
        ALTER TABLE public.product_variants ADD CONSTRAINT fk_product_variants_website_tenant
            FOREIGN KEY (website_id, tenant_id) REFERENCES public.websites(id, tenant_id)
            ON DELETE RESTRICT NOT VALID;
        ALTER TABLE public.product_variants VALIDATE CONSTRAINT fk_product_variants_website_tenant;
    END IF;

    IF NOT public.check_composite_fk_exists('public.product_variants', 'public.products', 'product_id', 'tenant_id', 'id', 'tenant_id') THEN
        ALTER TABLE public.product_variants ADD CONSTRAINT fk_product_variants_product_tenant
            FOREIGN KEY (product_id, tenant_id) REFERENCES public.products(id, tenant_id)
            ON DELETE RESTRICT NOT VALID;
        ALTER TABLE public.product_variants VALIDATE CONSTRAINT fk_product_variants_product_tenant;
    END IF;

    -- PHA 6: CHUYỂN ĐỔI SANG NOT NULL AN TOÀN
    ALTER TABLE public.order_items ALTER COLUMN website_id SET NOT NULL;
    ALTER TABLE public.product_variants ALTER COLUMN website_id SET NOT NULL;

    SELECT count(*) INTO v_total_variants_snapshot FROM public.product_variants;

    -- GHI NHẬN HOÀN THÀNH VÀ DUY TRÌ MAINTENANCE/AUDIT GATE
    UPDATE public._migration_execution_log 
    SET completed_at = clock_timestamp(), 
        status = 'COMPLETED',
        holding_pid = NULL,
        maintenance_mode_active = FALSE,
        baseline_variants_count = v_total_variants_snapshot,
        processed_items_count = v_total_items_processed,
        processed_variants_count = v_total_variants_processed,
        quarantined_count = v_unresolved_quarantine,
        notes = 'Hoàn tất an toàn 100% với 4 Composite Foreign Keys và trigger theo dõi biến động.'
    WHERE migration_id = p_migration_id;

    PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
    RAISE NOTICE 'Migration % hoàn tất thành công 100%%.', p_migration_id;
END;
$$;

-- ============================================================================
-- 5. THỦ TỤC ROLLBACK AN TOÀN TOÀN DIỆN VỚI CHANGE CAPTURE GATE
-- ============================================================================
CREATE OR REPLACE PROCEDURE public.rollback_safe_website_id_migration(p_migration_id VARCHAR)
LANGUAGE plpgsql AS $$
DECLARE
    v_lock_acquired BOOLEAN;
    v_completed_at TIMESTAMPTZ;
    v_status VARCHAR(20);
    v_mutations_count BIGINT := 0;
    v_new_orders BIGINT := 0;
BEGIN
    -- 1. THIẾT LẬP ADVISORY LOCK
    SELECT pg_try_advisory_lock(hashtext('bestsell_v2_migration_lock')) INTO v_lock_acquired;
    IF NOT v_lock_acquired THEN
        RAISE EXCEPTION 'ROLLBACK CONCURRENCY CONFLICT: Một tiến trình khác đang thao tác trên database!';
    END IF;

    -- 2. XÁC MINH MIGRATION_ID VÀ CHỈ CHO PHÉP KHI TRẠNG THÁI LÀ COMPLETED
    SELECT status, completed_at
    INTO v_status, v_completed_at
    FROM public._migration_execution_log
    WHERE migration_id = p_migration_id;

    IF v_status IS NULL THEN
        PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
        RAISE EXCEPTION 'ROLLBACK BỊ TỪ CHỐI: Không tìm thấy phiên migration %!', p_migration_id;
    END IF;

    IF v_status <> 'COMPLETED' THEN
        PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
        RAISE EXCEPTION 'ROLLBACK BỊ TỪ CHỐI: Migration % không ở trạng thái COMPLETED (Trạng thái hiện tại: %)!', 
            p_migration_id, v_status;
    END IF;

    -- 3. KIỂM SOÁT THAY ĐỔI BIẾN ĐỘNG (CHANGE CAPTURE AUDIT)
    -- Kiểm tra tất cả thao tác INSERT, UPDATE, DELETE xảy ra trên order_items & product_variants sau migration
    SELECT count(*) INTO v_mutations_count
    FROM public._migration_data_mutations
    WHERE migration_id = p_migration_id 
      AND occurred_at > v_completed_at;

    SELECT count(*) INTO v_new_orders
    FROM public.orders
    WHERE ordered_at > v_completed_at;

    -- BẢO VỆ TUYỆT ĐỐI: NẾU PHÁT HIỆN BẤT KỲ BIẾN ĐỘNG NÀO (INSERT/UPDATE/DELETE), CẤM DROP COLUMN!
    IF v_mutations_count > 0 OR v_new_orders > 0 THEN
        PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
        RAISE EXCEPTION 'ROLLBACK BỊ TỪ CHỐI AN TOÀN: Phát hiện % biến động dữ liệu (INSERT/UPDATE/DELETE) và % đơn hàng mới sau thời điểm migration hoàn tất (% lúc %). Tuyệt đối không được xóa cột website_id!',
            v_mutations_count, v_new_orders, p_migration_id, v_completed_at;
    END IF;

    -- 4. THỰC HIỆN ROLLBACK DDL KHI ĐÃ CHỨNG MINH DỮ LIỆU HOÀN TOÀN AN TOÀN
    ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS fk_order_items_website_tenant;
    ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS fk_order_items_order_tenant;
    ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS fk_product_variants_website_tenant;
    ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS fk_product_variants_product_tenant;

    ALTER TABLE public.order_items ALTER COLUMN website_id DROP NOT NULL;
    ALTER TABLE public.product_variants ALTER COLUMN website_id DROP NOT NULL;

    ALTER TABLE public.order_items DROP COLUMN IF EXISTS website_id;
    ALTER TABLE public.product_variants DROP COLUMN IF EXISTS website_id;

    -- GỠ BỎ CÁC TRIGGER THEO DÕI BIẾN ĐỘNG KHI ROLLBACK THÀNH CÔNG
    DROP TRIGGER IF EXISTS trg_track_mutations_order_items ON public.order_items;
    DROP TRIGGER IF EXISTS trg_track_mutations_product_variants ON public.product_variants;

    UPDATE public._migration_execution_log 
    SET status = 'ROLLED_BACK', notes = format('Rollback an toàn thành công lúc %s.', clock_timestamp())
    WHERE migration_id = p_migration_id;

    PERFORM pg_advisory_unlock(hashtext('bestsell_v2_migration_lock'));
    RAISE NOTICE 'Rollback migration % hoàn tất an toàn 100%%.', p_migration_id;
END;
$$;

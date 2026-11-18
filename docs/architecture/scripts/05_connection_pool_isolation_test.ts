/**
 * SCRIPT 05: BỘ KIỂM THỬ POSTGRESQL 16 - CÔ LẬP POOL, RLS, COMPOSITE FK VÀ BR-CUST-001
 * File: 05_connection_pool_isolation_test.ts
 * Mã tài liệu: BS-V2-ARCH-15.8.2
 * 
 * ============================================================================
 * QUY ĐỊNH VỀ TRẠNG THÁI KIỂM THỬ (TEST READINESS SPECIFICATION):
 * [X] STATUS: DRAFTED - STATIC CHECKED (Kiểm tra tĩnh cấu trúc mã nguồn theo TypeScript/Jest)
 * [X] RUNTIME REQUIREMENT: Cần máy chủ PostgreSQL 16 Server và Test DB.
 * [X] KẾ HOẠCH THỰC THI: Sẽ được chạy thực tế trong Test Runner CI/CD tại Giai đoạn 3.
 * ============================================================================
 */

import { Pool, PoolClient } from 'pg';

describe('BS-V2 Security, Tenancy & Constraints Test Suite (PostgreSQL 16 Readiness)', () => {
  let pool: Pool;
  let adminPool: Pool;
  let activeClient: PoolClient | null = null;

  // 1. FIXTURES DỮ LIỆU ĐỘC LẬP THEO MÔ HÌNH 1 TENANT - N WEBSITES
  const FIXTURES = {
    TENANT_A: {
      tenantId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      tenantName: 'Tenant Alpha Corp',
      ownerUserId: '00000000-0000-0000-0000-0000000000a1',
      editorUserId: '00000000-0000-0000-0000-0000000000a2',
      managerUserId: '00000000-0000-0000-0000-0000000000a3',
      websiteA1Id: '11111111-1111-1111-1111-111111111111',
      websiteA2Id: '11111111-1111-1111-1111-111111111112',
      // Dữ liệu khách hàng dùng chung theo quy tắc BR-CUST-001
      sharedCustomerId: '55555555-5555-5555-5555-555555555551',
      customerEmail: 'customer_shared@alpha.vn',
      orderA1Id: '00000000-0000-0000-0000-0000000000a1',
      orderA2Id: '00000000-0000-0000-0000-0000000000a2',
      productA1Id: '33333333-3333-3333-3333-3333333333a1',
      variantA1Id: '44444444-4444-4444-4444-4444444444a1',
    },
    TENANT_B: {
      tenantId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
      tenantName: 'Tenant Beta Corp',
      ownerUserId: '00000000-0000-0000-0000-0000000000b1',
      websiteB1Id: '22222222-2222-2222-2222-222222222222',
      customerId: '55555555-5555-5555-5555-555555555552',
      orderB1Id: '00000000-0000-0000-0000-0000000000b1',
      productB1Id: '33333333-3333-3333-3333-3333333333b1',
      variantB1Id: '44444444-4444-4444-4444-4444444444b1',
    },
    FOREIGN_USER: {
      userId: '99999999-9999-9999-9999-999999999999',
    },
  };

  beforeAll(async () => {
    adminPool = new Pool({
      connectionString: process.env.ADMIN_DATABASE_URL || 'postgresql://postgres:secret@localhost:5432/bestsell_test',
    });

    pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://bestsell_app:secret@localhost:5432/bestsell_test',
      max: 1, // Ép tái sử dụng 1 kết nối vật lý để test Connection Pool context reset
      idleTimeoutMillis: 30000,
    });

    // SEED FIXTURES ĐẦY ĐỦ TRÊN DATABASE TEST
    const admin = await adminPool.connect();
    try {
      await admin.query('BEGIN');

      // 1. Tạo Accounts & Tenants
      await admin.query(`
        INSERT INTO accounts (id, email, password_hash)
        VALUES 
          ('${FIXTURES.TENANT_A.ownerUserId}', 'owner_a@alpha.vn', 'hash_a1'),
          ('${FIXTURES.TENANT_A.editorUserId}', 'editor_a@alpha.vn', 'hash_a2'),
          ('${FIXTURES.TENANT_A.managerUserId}', 'manager_a@alpha.vn', 'hash_a3'),
          ('${FIXTURES.TENANT_B.ownerUserId}', 'owner_b@beta.vn', 'hash_b1')
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO tenants (id, owner_account_id, tenant_name, tenant_code, status)
        VALUES 
          ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.ownerUserId}', '${FIXTURES.TENANT_A.tenantName}', 'alpha', 'ACTIVE'),
          ('${FIXTURES.TENANT_B.tenantId}', '${FIXTURES.TENANT_B.ownerUserId}', '${FIXTURES.TENANT_B.tenantName}', 'beta', 'ACTIVE')
        ON CONFLICT (id) DO NOTHING;

        -- 2. Tạo Tenant Users
        INSERT INTO tenant_users (tenant_id, user_id, status)
        VALUES 
          ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.ownerUserId}', 'ACTIVE'),
          ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.editorUserId}', 'ACTIVE'),
          ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.managerUserId}', 'ACTIVE'),
          ('${FIXTURES.TENANT_B.tenantId}', '${FIXTURES.TENANT_B.ownerUserId}', 'ACTIVE')
        ON CONFLICT DO NOTHING;

        -- 3. Tạo Websites (Tenant A có Website A1 & A2; Tenant B có B1)
        INSERT INTO websites (id, tenant_id, website_name, default_subdomain, status)
        VALUES 
          ('${FIXTURES.TENANT_A.websiteA1Id}', '${FIXTURES.TENANT_A.tenantId}', 'Alpha Store 1', 'alpha-1', 'PUBLISHED'),
          ('${FIXTURES.TENANT_A.websiteA2Id}', '${FIXTURES.TENANT_A.tenantId}', 'Alpha Store 2', 'alpha-2', 'PUBLISHED'),
          ('${FIXTURES.TENANT_B.websiteB1Id}', '${FIXTURES.TENANT_B.tenantId}', 'Beta Store 1', 'beta-1', 'PUBLISHED')
        ON CONFLICT (id) DO NOTHING;

        -- 4. Phân quyền Website Users
        INSERT INTO website_users (website_id, tenant_id, user_id)
        VALUES 
          ('${FIXTURES.TENANT_A.websiteA1Id}', '${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.editorUserId}'),
          ('${FIXTURES.TENANT_A.websiteA1Id}', '${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.managerUserId}'),
          ('${FIXTURES.TENANT_A.websiteA2Id}', '${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.managerUserId}')
        ON CONFLICT DO NOTHING;

        -- 5. Khách hàng dùng chung trong Tenant A (BR-CUST-001)
        INSERT INTO customers (id, website_id, tenant_id, full_name, email, phone)
        VALUES 
          ('${FIXTURES.TENANT_A.sharedCustomerId}', '${FIXTURES.TENANT_A.websiteA1Id}', '${FIXTURES.TENANT_A.tenantId}', 'Nguyen Van A', '${FIXTURES.TENANT_A.customerEmail}', '0901234567'),
          ('${FIXTURES.TENANT_B.customerId}', '${FIXTURES.TENANT_B.websiteB1Id}', '${FIXTURES.TENANT_B.tenantId}', 'Tran Van B', 'cust_b@beta.vn', '0909999999')
        ON CONFLICT (id) DO NOTHING;

        -- 6. Đơn hàng phát sinh trên cả Website A1 và Website A2 của cùng khách hàng
        INSERT INTO orders (id, website_id, tenant_id, customer_id, order_number, total_amount, shipping_address)
        VALUES 
          ('${FIXTURES.TENANT_A.orderA1Id}', '${FIXTURES.TENANT_A.websiteA1Id}', '${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.sharedCustomerId}', 'ORD-A1-001', 200000, 'Dia chi A1'),
          ('${FIXTURES.TENANT_A.orderA2Id}', '${FIXTURES.TENANT_A.websiteA2Id}', '${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_A.sharedCustomerId}', 'ORD-A2-001', 350000, 'Dia chi A2'),
          ('${FIXTURES.TENANT_B.orderB1Id}', '${FIXTURES.TENANT_B.websiteB1Id}', '${FIXTURES.TENANT_B.tenantId}', '${FIXTURES.TENANT_B.customerId}', 'ORD-B1-001', 500000, 'Dia chi B1')
        ON CONFLICT (id) DO NOTHING;

        -- 7. Sản phẩm và Biến thể
        INSERT INTO products (id, website_id, tenant_id, product_name, slug, main_image_url, base_price)
        VALUES 
          ('${FIXTURES.TENANT_A.productA1Id}', '${FIXTURES.TENANT_A.websiteA1Id}', '${FIXTURES.TENANT_A.tenantId}', 'Sản phẩm Alpha 1', 'sp-alpha-1', 'img.png', 100000),
          ('${FIXTURES.TENANT_B.productB1Id}', '${FIXTURES.TENANT_B.websiteB1Id}', '${FIXTURES.TENANT_B.tenantId}', 'Sản phẩm Beta 1', 'sp-beta-1', 'img.png', 200000)
        ON CONFLICT (id) DO NOTHING;

        INSERT INTO product_variants (id, product_id, website_id, tenant_id, sku, variant_name, price)
        VALUES 
          ('${FIXTURES.TENANT_A.variantA1Id}', '${FIXTURES.TENANT_A.productA1Id}', '${FIXTURES.TENANT_A.websiteA1Id}', '${FIXTURES.TENANT_A.tenantId}', 'SKU-A1', 'Hộp 1kg', 100000),
          ('${FIXTURES.TENANT_B.variantB1Id}', '${FIXTURES.TENANT_B.productB1Id}', '${FIXTURES.TENANT_B.websiteB1Id}', '${FIXTURES.TENANT_B.tenantId}', 'SKU-B1', 'Hộp 2kg', 200000)
        ON CONFLICT (id) DO NOTHING;
      `);
      await admin.query('COMMIT');
    } catch (err) {
      await admin.query('ROLLBACK');
      throw err;
    } finally {
      admin.release();
    }
  });

  afterAll(async () => {
    // Dọn sạch fixtures sau khi hoàn tất toàn bộ test
    const admin = await adminPool.connect();
    try {
      await admin.query('BEGIN');
      await admin.query(`
        DELETE FROM product_variants WHERE tenant_id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
        DELETE FROM products WHERE tenant_id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
        DELETE FROM orders WHERE tenant_id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
        DELETE FROM customers WHERE tenant_id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
        DELETE FROM website_users WHERE tenant_id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
        DELETE FROM websites WHERE tenant_id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
        DELETE FROM tenant_users WHERE tenant_id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
        DELETE FROM tenants WHERE id IN ('${FIXTURES.TENANT_A.tenantId}', '${FIXTURES.TENANT_B.tenantId}');
      `);
      await admin.query('COMMIT');
    } finally {
      admin.release();
      await pool.end();
      await adminPool.end();
    }
  });

  afterEach(async () => {
    if (activeClient) {
      try {
        await activeClient.query('ROLLBACK');
      } catch (err) {
        // Ignored
      }
      activeClient.release();
      activeClient = null;
    }
  });

  // ==========================================================================
  // PHẦN 1: BỘ 10 KỊCH BẢN KIỂM THỬ AN NINH & CÔ LẬP
  // ==========================================================================

  it('TC-01: Tenant A accesses Tenant A data successfully', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');
    await activeClient.query(
      'SELECT public.set_verified_tenant_context($1, $2, $3)',
      [FIXTURES.TENANT_A.ownerUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
    );

    const res = await activeClient.query('SELECT order_number FROM orders WHERE id = $1', [FIXTURES.TENANT_A.orderA1Id]);
    expect(res.rows.length).toBe(1);
    expect(res.rows[0].order_number).toBe('ORD-A1-001');
    await activeClient.query('COMMIT');
  });

  it('TC-02: Tenant A attempting to read Tenant B data receives 0 rows (Fail-Closed)', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');
    await activeClient.query(
      'SELECT public.set_verified_tenant_context($1, $2, $3)',
      [FIXTURES.TENANT_A.ownerUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
    );

    const res = await activeClient.query('SELECT * FROM orders WHERE id = $1', [FIXTURES.TENANT_B.orderB1Id]);
    expect(res.rows.length).toBe(0);
    await activeClient.query('COMMIT');
  });

  it('TC-03: Tenant A attempting to update Tenant B data affects 0 rows', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');
    await activeClient.query(
      'SELECT public.set_verified_tenant_context($1, $2, $3)',
      [FIXTURES.TENANT_A.ownerUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
    );

    const updateRes = await activeClient.query(
      'UPDATE orders SET total_amount = 0 WHERE id = $1',
      [FIXTURES.TENANT_B.orderB1Id]
    );
    expect(updateRes.rowCount).toBe(0);
    await activeClient.query('COMMIT');
  });

  it('TC-04: Website A1 user cannot access Website B1 of Tenant B', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');

    await expect(
      activeClient.query(
        'SELECT public.set_verified_tenant_context($1, $2, $3)',
        [FIXTURES.TENANT_A.ownerUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_B.websiteB1Id]
      )
    ).rejects.toThrow(/SECURITY INTEGRITY VIOLATION/);

    await activeClient.query('ROLLBACK');
  });

  it('TC-05: User not belonging to Tenant fails to set context (Access Denied Exception)', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');

    await expect(
      activeClient.query(
        'SELECT public.set_verified_tenant_context($1, $2, $3)',
        [FIXTURES.FOREIGN_USER.userId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
      )
    ).rejects.toThrow(/SECURITY ACCESS DENIED/);

    await activeClient.query('ROLLBACK');
  });

  it('TC-06: Inactive or revoked user membership is rejected when establishing context', async () => {
    await adminPool.query(
      "UPDATE tenant_users SET status = 'DISABLED' WHERE user_id = $1 AND tenant_id = $2",
      [FIXTURES.TENANT_A.editorUserId, FIXTURES.TENANT_A.tenantId]
    );

    activeClient = await pool.connect();
    await activeClient.query('BEGIN');

    await expect(
      activeClient.query(
        'SELECT public.set_verified_tenant_context($1, $2, $3)',
        [FIXTURES.TENANT_A.editorUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
      )
    ).rejects.toThrow(/SECURITY ACCESS DENIED/);

    await activeClient.query('ROLLBACK');

    // Khôi phục lại trạng thái
    await adminPool.query(
      "UPDATE tenant_users SET status = 'ACTIVE' WHERE user_id = $1 AND tenant_id = $2",
      [FIXTURES.TENANT_A.editorUserId, FIXTURES.TENANT_A.tenantId]
    );
  });

  it('TC-07: Content Editor cannot self-elevate to Tenant Admin via UPDATE tenant_users', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');
    await activeClient.query(
      'SELECT public.set_verified_tenant_context($1, $2, $3)',
      [FIXTURES.TENANT_A.editorUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
    );

    // Cố tình sửa bảng tenant_users để nâng vai trò -> Bị RLS p_tenant_users_rbac_update chặn (0 row)
    const elevateAttempt = await activeClient.query(
      "UPDATE tenant_users SET status = 'ACTIVE' WHERE user_id = $1 AND tenant_id = $2",
      [FIXTURES.TENANT_A.editorUserId, FIXTURES.TENANT_A.tenantId]
    );
    expect(elevateAttempt.rowCount).toBe(0);
    await activeClient.query('COMMIT');
  });

  it('TC-08: Trying to spoof GUC directly via set_config() is defeated by HMAC signature check', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');

    // Kẻ tấn công tự ý gọi set_config mà không qua hàm set_verified_tenant_context
    await activeClient.query("SELECT set_config('app.current_tenant_id', $1, true)", [FIXTURES.TENANT_B.tenantId]);

    // Truy vấn dữ liệu: Do không có context_signature hợp lệ, is_security_context_valid() trả về FALSE -> 0 rows
    const res = await activeClient.query('SELECT * FROM orders');
    expect(res.rows.length).toBe(0);

    await activeClient.query('ROLLBACK');
  });

  it('TC-09: Unauthenticated queries without context evaluate to 0 rows (Fail-Closed)', async () => {
    activeClient = await pool.connect();
    const res = await activeClient.query('SELECT * FROM orders');
    expect(res.rows.length).toBe(0);
    activeClient.release();
    activeClient = null;
  });

  it('TC-10: Application role bestsell_app cannot physically delete orders (SQLSTATE 42501)', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');
    await activeClient.query(
      'SELECT public.set_verified_tenant_context($1, $2, $3)',
      [FIXTURES.TENANT_A.ownerUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
    );

    await expect(
      activeClient.query('DELETE FROM orders WHERE id = $1', [FIXTURES.TENANT_A.orderA1Id])
    ).rejects.toMatchObject({
      code: '42501',
    });

    await activeClient.query('ROLLBACK');
  });

  // ==========================================================================
  // PHẦN 2: BỘ KIỂM THỬ COMPOSITE FOREIGN KEYS (TC-FK)
  // ==========================================================================

  it('TC-FK-01: Reject inserting product_variant with mismatched website and tenant (23503)', async () => {
    const admin = await adminPool.connect();
    try {
      await admin.query('BEGIN');
      // Thử tạo biến thể thuộc Website A1 nhưng tenant_id lại là Tenant B -> Phải vi phạm Composite FK
      await expect(
        admin.query(`
          INSERT INTO product_variants (id, product_id, website_id, tenant_id, sku, variant_name, price)
          VALUES (
            '99999999-0000-0000-0000-000000000001',
            '${FIXTURES.TENANT_A.productA1Id}',
            '${FIXTURES.TENANT_A.websiteA1Id}',
            '${FIXTURES.TENANT_B.tenantId}',
            'SKU-MISMATCH-1', 'Test', 1000
          );
        `)
      ).rejects.toMatchObject({
        code: '23503', // foreign_key_violation
      });
      await admin.query('ROLLBACK');
    } finally {
      admin.release();
    }
  });

  // ==========================================================================
  // PHẦN 3: BỘ KIỂM THỬ QUY TẮC BR-CUST-001 (SHARED CUSTOMER MANAGEMENT)
  // ==========================================================================

  it('TC-CUST-01: Tenant Admin sees unified customer profile across Website A1 and A2', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');
    // Đăng nhập dưới quyền Store Manager / Tenant Admin quản lý toàn Tenant
    await activeClient.query(
      'SELECT public.set_verified_tenant_context($1, $2, $3)',
      [FIXTURES.TENANT_A.ownerUserId, FIXTURES.TENANT_A.tenantId, FIXTURES.TENANT_A.websiteA1Id]
    );

    // Kiểm tra hồ sơ khách hàng
    const custRes = await activeClient.query(
      'SELECT * FROM customers WHERE id = $1',
      [FIXTURES.TENANT_A.sharedCustomerId]
    );
    expect(custRes.rows.length).toBe(1);
    expect(custRes.rows[0].email).toBe(FIXTURES.TENANT_A.customerEmail);

    // Xác nhận 2 đơn hàng thuộc 2 website khác nhau (A1 và A2) đều trỏ về cùng khách hàng này
    const ordersRes = await activeClient.query(
      'SELECT id, website_id FROM orders WHERE customer_id = $1 ORDER BY website_id',
      [FIXTURES.TENANT_A.sharedCustomerId]
    );
    expect(ordersRes.rows.length).toBe(2);
    expect(ordersRes.rows[0].website_id).toBe(FIXTURES.TENANT_A.websiteA1Id);
    expect(ordersRes.rows[1].website_id).toBe(FIXTURES.TENANT_A.websiteA2Id);

    await activeClient.query('COMMIT');
  });

  it('TC-CUST-02: Tenant B cannot access customer profile of Tenant A (BR-CUST-001 Fail-Closed)', async () => {
    activeClient = await pool.connect();
    await activeClient.query('BEGIN');
    await activeClient.query(
      'SELECT public.set_verified_tenant_context($1, $2, $3)',
      [FIXTURES.TENANT_B.ownerUserId, FIXTURES.TENANT_B.tenantId, FIXTURES.TENANT_B.websiteB1Id]
    );

    const custRes = await activeClient.query(
      'SELECT * FROM customers WHERE id = $1',
      [FIXTURES.TENANT_A.sharedCustomerId]
    );
    expect(custRes.rows.length).toBe(0); // Tenant B hoàn toàn không nhìn thấy khách hàng của Tenant A

    await activeClient.query('COMMIT');
  });
});

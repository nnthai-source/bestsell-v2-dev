/**
 * BestSell V2 Commerce Catalog & Multi-tenant Storefront Module
 * Handles categories, products, store settings, and dynamic shop rendering.
 */

export const DEFAULT_HONGTO_CATEGORIES = [
  {
    id: "cat-nuoc-hoa",
    name: "Nước hoa cao cấp",
    slug: "nuoc-hoa-cao-cap",
    icon: "fa-solid fa-spray-can-sparkles",
    desc: "Nước hoa chính hãng, hương thơm thanh lịch và quyến rũ",
    display_order: 1
  },
  {
    id: "cat-hop-qua-tet",
    name: "Hộp quà Tết & Yến sào 2026",
    slug: "hop-qua-tet-yen-sao",
    icon: "fa-solid fa-gift",
    desc: "Hộp quà Tết thượng hạng biếu đối tác, người thân sum vầy",
    display_order: 2
  },
  {
    id: "cat-doanh-nghiep",
    name: "Bộ sưu tập Doanh nghiệp",
    slug: "bo-suu-tap-doanh-nghiep",
    icon: "fa-solid fa-boxes-packing",
    desc: "Đóng gói theo ngân sách doanh nghiệp, chiết khấu hấp dẫn",
    display_order: 3
  }
];

export const DEFAULT_HONGTO_PRODUCTS = [
  {
    id: "PRD-HT-01",
    category_id: "cat-nuoc-hoa",
    name: "Lancôme Trésor Eau de Parfum",
    slug: "lancome-tresor-eau-de-parfum",
    brand: "Lancôme",
    badge: "Bán chạy nhất",
    desc: "Nữ tính và cổ điển, sắc hổ phách và chai thủy tinh bắt sáng, lưu hương 8-12h quyến rũ.",
    image: "/saas-ui/assets/images/shophongto/lancome-tresor.png",
    price: 1140000,
    compare_price: 1350000,
    stock: 28,
    sku: "SKU-LANCOME-TRE"
  },
  {
    id: "PRD-HT-02",
    category_id: "cat-nuoc-hoa",
    name: "Elizabeth Arden White Tea",
    slug: "elizabeth-arden-white-tea",
    brand: "Elizabeth Arden",
    badge: "Hương thanh lịch",
    desc: "Hương thanh nhẹ, tươi mát thanh lịch cho ngày đi làm, gặp gỡ đối tác và hẹn hò.",
    image: "/saas-ui/assets/images/shophongto/elizabeth-arden-white-tea.png",
    price: 950000,
    compare_price: 1150000,
    stock: 42,
    sku: "SKU-EA-WHITE-TEA"
  },
  {
    id: "PRD-HT-03",
    category_id: "cat-hop-qua-tet",
    name: "Hộp quà Tết yến sào đỏ ánh kim",
    slug: "hop-qua-tet-yen-sao-do-anh-kim",
    brand: "Hồng Tỏ Yến Sào",
    badge: "Thượng hạng",
    desc: "Hộp đỏ nổi bật, viền vàng sang trọng, biếu người thân & đối tác dịp Tết Bính Ngọ 2026.",
    image: "/saas-ui/assets/images/shophongto/hop-qua-tet-yen-sao-do-anh-kim.png",
    price: 1850000,
    compare_price: 2100000,
    stock: 15,
    sku: "SKU-TET-YEN-DO"
  },
  {
    id: "PRD-HT-04",
    category_id: "cat-hop-qua-tet",
    name: "Hộp quà Tết tròn hoa xanh",
    slug: "hop-qua-tet-tron-hoa-xanh",
    brand: "Hồng Tỏ Khởi Sắc",
    badge: "Thanh tao",
    desc: "Sắc xanh nổi bật trên nền hộp đậm phối quai tre và chữ vàng, tượng trưng tài lộc bình an.",
    image: "/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-xanh.png",
    price: 1650000,
    compare_price: 1900000,
    stock: 18,
    sku: "SKU-TET-HOA-XANH"
  },
  {
    id: "PRD-HT-05",
    category_id: "cat-hop-qua-tet",
    name: "Hộp quà Tết tròn hoa đỏ",
    slug: "hop-qua-tet-tron-hoa-do",
    brand: "Hồng Tỏ Khởi Sắc",
    badge: "May mắn",
    desc: "Hoa đỏ nền đỏ trầm, điểm chữ vàng và quai tre rực rỡ, mang sắc xuân rộn ràng vào nhà.",
    image: "/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-do.png",
    price: 1650000,
    compare_price: 1900000,
    stock: 20,
    sku: "SKU-TET-HOA-DO"
  },
  {
    id: "PRD-HT-06",
    category_id: "cat-doanh-nghiep",
    name: "Bộ sưu tập Quà Tết Sum Vầy 2026",
    slug: "bo-suu-tap-qua-tet-sum-vay-2026",
    brand: "Hồng Tỏ Premium",
    badge: "Bộ sưu tập 2026",
    desc: "Đóng gói theo ngân sách yêu cầu, kèm thiệp chúc tết và in logo doanh nghiệp theo số lượng.",
    image: "/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png",
    price: 2200000,
    compare_price: 2500000,
    stock: 12,
    sku: "SKU-TET-SUM-VAY"
  }
];

export async function ensureCommerceCatalogTables(db) {
  if (!db) return;
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS tenant_categories (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      icon TEXT DEFAULT '',
      image TEXT DEFAULT '',
      desc TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(store_id, slug)
    );
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_categories_store ON tenant_categories (store_id, display_order ASC, created_at ASC);
  `).run();
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS tenant_products (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      category_id TEXT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      brand TEXT DEFAULT '',
      badge TEXT DEFAULT '',
      desc TEXT DEFAULT '',
      image TEXT DEFAULT '',
      images_json TEXT DEFAULT '[]',
      price INTEGER NOT NULL DEFAULT 0,
      compare_price INTEGER NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      sku TEXT DEFAULT '',
      variants_json TEXT DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'active',
      cost_price INTEGER DEFAULT 0,
      weighted_avg_cost INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(store_id, slug)
    );
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_products_store_cat ON tenant_products (store_id, category_id, status);
  `).run();
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS tenant_store_settings (
      store_id TEXT PRIMARY KEY,
      store_name TEXT NOT NULL,
      logo TEXT DEFAULT '',
      banner TEXT DEFAULT '',
      hotline TEXT DEFAULT '',
      zalo TEXT DEFAULT '',
      email TEXT DEFAULT '',
      address TEXT DEFAULT '',
      subdomain TEXT DEFAULT '',
      theme_color TEXT DEFAULT '#e11d48',
      bank_name TEXT DEFAULT 'VietinBank',
      bank_account_no TEXT DEFAULT '0903178339',
      bank_account_name TEXT DEFAULT 'HỒNG TỎ',
      bank_bin TEXT DEFAULT '970436',
      updated_at TEXT NOT NULL
    );
  `).run();
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS inventory_ledgers (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      sku TEXT NOT NULL,
      movement_type TEXT NOT NULL DEFAULT 'inward' CHECK (movement_type IN ('inward', 'outward', 'adjustment')),
      qty_change INTEGER NOT NULL,
      unit_cost_vnd INTEGER NOT NULL DEFAULT 0,
      running_stock INTEGER NOT NULL,
      weighted_avg_cost_vnd INTEGER NOT NULL DEFAULT 0,
      idempotency_key TEXT UNIQUE,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_inventory_store_sku ON inventory_ledgers (store_id, sku, created_at DESC);
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_inventory_idempotency ON inventory_ledgers (store_id, idempotency_key);
  `).run();

  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN cost_price INTEGER DEFAULT 0").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN weighted_avg_cost INTEGER DEFAULT 0").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN product_type TEXT DEFAULT 'general'").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN selling_mode TEXT DEFAULT 'listed'").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN price_display_text TEXT DEFAULT ''").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN attributes_json TEXT DEFAULT '[]'").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN b2b_quote_enabled INTEGER DEFAULT 0").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_products ADD COLUMN b2b_quote_note TEXT DEFAULT ''").run(); } catch {}
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS b2b_quote_requests (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        product_id TEXT,
        product_name TEXT NOT NULL,
        sku TEXT DEFAULT '',
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        customer_email TEXT DEFAULT '',
        organization_name TEXT DEFAULT '',
        quantity INTEGER DEFAULT 1,
        need_vat INTEGER DEFAULT 0,
        notes TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'NEW',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `).run();
    await db.prepare(`
      CREATE INDEX IF NOT EXISTS idx_b2b_quotes_store ON b2b_quote_requests (store_id, status, created_at DESC);
    `).run();
  } catch {}
  try { await db.prepare("ALTER TABLE tenant_store_settings ADD COLUMN bank_name TEXT DEFAULT 'VietinBank'").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_store_settings ADD COLUMN bank_account_no TEXT DEFAULT '0903178339'").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_store_settings ADD COLUMN bank_account_name TEXT DEFAULT 'HỒNG TỎ'").run(); } catch {}
  try { await db.prepare("ALTER TABLE tenant_store_settings ADD COLUMN bank_bin TEXT DEFAULT '970436'").run(); } catch {}
}

export async function seedShopHongToIfNeeded(db, storeId = "shophongto") {
  if (!db) return;
  // Ensure default bank info for shophongto
  if (storeId === "shophongto") {
    try {
      await db.prepare(`
        UPDATE tenant_store_settings
        SET bank_name = COALESCE(NULLIF(bank_name, ''), 'VietinBank'),
            bank_account_no = COALESCE(NULLIF(bank_account_no, ''), '0903178339'),
            bank_account_name = COALESCE(NULLIF(bank_account_name, ''), 'HỒNG TỎ'),
            bank_bin = COALESCE(NULLIF(bank_bin, ''), '970436')
        WHERE store_id = 'shophongto'
      `).run();
    } catch {}
  }
  const countRow = await db.prepare("SELECT COUNT(*) as c FROM tenant_categories WHERE store_id = ?").bind(storeId).first();
  const settingsRow = await db.prepare("SELECT store_id FROM tenant_store_settings WHERE store_id = ?").bind(storeId).first();
  if ((countRow && countRow.c > 0) || settingsRow) return;

  const now = new Date().toISOString();
  // 1. Settings
  await db.prepare(`
    INSERT OR REPLACE INTO tenant_store_settings (store_id, store_name, logo, banner, hotline, zalo, email, address, subdomain, theme_color, bank_name, bank_account_no, bank_account_name, bank_bin, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    storeId,
    "Shop Hồng Tỏ Thân Thiện",
    "/saas-ui/assets/images/shophongto/lancome-tresor.png",
    "/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png",
    "0903 178 339",
    "0903 178 339",
    "hongto2411@gmail.com",
    "TP. Hồ Chí Minh",
    storeId,
    "#e11d48",
    "VietinBank",
    "0903178339",
    "HỒNG TỎ",
    "970436",
    now
  ).run();

  // 2. Categories
  for (const cat of DEFAULT_HONGTO_CATEGORIES) {
    await db.prepare(`
      INSERT OR IGNORE INTO tenant_categories (id, store_id, name, slug, icon, image, desc, display_order, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).bind(
      cat.id,
      storeId,
      cat.name,
      cat.slug,
      cat.icon,
      "",
      cat.desc,
      cat.display_order,
      now,
      now
    ).run();
  }

  // 3. Products
  for (const p of DEFAULT_HONGTO_PRODUCTS) {
    const variants = [{ sku: p.sku, label: "Tiêu chuẩn", price: p.price, stock: p.stock }];
    await db.prepare(`
      INSERT OR IGNORE INTO tenant_products (id, store_id, category_id, name, slug, brand, badge, desc, image, images_json, price, compare_price, stock, sku, variants_json, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
    `).bind(
      p.id,
      storeId,
      p.category_id,
      p.name,
      p.slug,
      p.brand,
      p.badge,
      p.desc,
      p.image,
      JSON.stringify([p.image]),
      p.price,
      p.compare_price,
      p.stock,
      p.sku,
      JSON.stringify(variants),
      now,
      now
    ).run();
  }
}

async function verifyStoreAccess(request, env, targetStoreId, getSessionFn) {
  if (typeof getSessionFn !== "function") return { ok: true };
  const session = await getSessionFn(request, env);
  if (!session) {
    return { ok: false, status: 401, error: "UNAUTHENTICATED", message: "Yêu cầu đăng nhập để thực hiện thao tác này." };
  }
  const isPlatform = session.role === "platform_admin";
  const isAuthorizedStore = session.store_id === targetStoreId;
  if (!isPlatform && !isAuthorizedStore) {
    return { ok: false, status: 403, error: "FORBIDDEN", message: `Không có quyền thao tác trên cửa hàng '${targetStoreId}'.` };
  }
  return { ok: true, session };
}

export async function handleCommerceCatalogApi(request, env, url, getSessionFn = null) {
  if (!env?.DB) {
    return new Response(JSON.stringify({ ok: false, error: "DB_UNAVAILABLE", message: "Chưa kết nối cơ sở dữ liệu." }), {
      status: 503,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }

  await ensureCommerceCatalogTables(env.DB);

  const pathname = url.pathname;
  const method = request.method.toUpperCase();
  let storeId = (url.searchParams.get("storeId") || "").trim().toLowerCase();
  if (!storeId) {
    const host = request.headers.get("host") || "";
    const hostParts = host.split('.');
    if (hostParts.length >= 3 && hostParts[0] !== 'www' && hostParts[0] !== 'staging') {
      storeId = hostParts[0].toLowerCase();
    }
  }
  if (!storeId) storeId = "shophongto";

  // Auto seed default for shophongto on first call
  if (storeId === "shophongto") {
    await seedShopHongToIfNeeded(env.DB, "shophongto");
  }

  // 1. GET full catalog for store (Public Storefront & Tenant Admin)
  if ((pathname === "/api/tenant/catalog" || pathname === "/api/public/catalog") && (method === "GET" || method === "HEAD")) {
    const settings = await env.DB.prepare("SELECT * FROM tenant_store_settings WHERE store_id = ?").bind(storeId).first();
    let studioHero = null;
    let studioHeader = null;
    let studioFeatures = null;
    let studioTestimonials = null;
    try {
      const pageRow = await env.DB.prepare(
        "SELECT blocks_json FROM staging_studio_pages WHERE store_id = ? AND page_key = 'home' ORDER BY CASE revision_kind WHEN 'published' THEN 1 ELSE 2 END ASC LIMIT 1"
      ).bind(storeId).first();
      if (pageRow && pageRow.blocks_json) {
        const blocks = JSON.parse(pageRow.blocks_json);
        if (Array.isArray(blocks)) {
          const hBlock = blocks.find(b => b && b.type === 'hero');
          if (hBlock) {
            studioHero = {
              heading: hBlock.heading || '',
              subtitle: hBlock.subtitle || hBlock.description || '',
              badge: hBlock.badge || hBlock.eyebrow || '',
              cta: hBlock.cta || '',
              cta2: hBlock.cta2 || '',
              image: hBlock.image || '',
              bg: hBlock.bg || ''
            };
          }
          const hdrBlock = blocks.find(b => b && b.type === 'header');
          if (hdrBlock) {
            studioHeader = {
              heading: hdrBlock.heading || '',
              subtitle: hdrBlock.subtitle || '',
              cta: hdrBlock.cta || '',
              bg: hdrBlock.bg || ''
            };
          }
          const featBlock = blocks.find(b => b && b.type === 'features');
          if (featBlock) {
            studioFeatures = {
              heading: featBlock.heading || '',
              subtitle: featBlock.subtitle || '',
              items: Array.isArray(featBlock.items) ? featBlock.items : []
            };
          }
          const testBlock = blocks.find(b => b && b.type === 'testimonials');
          if (testBlock) {
            studioTestimonials = {
              heading: testBlock.heading || '',
              subtitle: testBlock.subtitle || '',
              reviews: Array.isArray(testBlock.reviews) ? testBlock.reviews : []
            };
          }
        }
      }
    } catch (e) {
      console.warn('[Catalog] Error fetching studio blocks:', e);
    }
    const categories = await env.DB.prepare(`
      SELECT c.*, (SELECT COUNT(*) FROM tenant_products p WHERE p.category_id = c.id AND p.store_id = c.store_id) as product_count
      FROM tenant_categories c
      WHERE c.store_id = ?
      ORDER BY c.display_order ASC, c.created_at ASC
    `).bind(storeId).all();

    const products = await env.DB.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM tenant_products p
      LEFT JOIN tenant_categories c ON c.id = p.category_id AND c.store_id = p.store_id
      WHERE p.store_id = ?
      ORDER BY p.created_at DESC
    `).bind(storeId).all();

    // DTO Whitelist Projection: sanitize sensitive internal data (cost_price, weighted_avg_cost, internal notes)
    const formattedProducts = (products.results || []).map(row => {
      let variants = [];
      try { variants = JSON.parse(row.variants_json || "[]"); } catch {}
      let images = [];
      try { images = JSON.parse(row.images_json || "[]"); } catch {}
      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        brand: row.brand || "",
        badge: row.badge || "",
        desc: row.desc || "",
        image: row.image || "",
        images: images,
        price: Number(row.price) || 0,
        compare_price: Number(row.compare_price) || 0,
        stock: Number(row.stock) || 0,
        sku: row.sku || "",
        category_id: row.category_id || null,
        category_name: row.category_name || "",
        category_slug: row.category_slug || "",
        product_type: row.product_type || "general",
        selling_mode: row.selling_mode || "listed",
        price_display_text: row.price_display_text || "",
        attributes: (() => { try { return JSON.parse(row.attributes_json || "[]"); } catch { return []; } })(),
        b2b_quote_enabled: Number(row.b2b_quote_enabled) || 0,
        b2b_quote_note: row.b2b_quote_note || "",
        variants: variants.length ? variants.map(v => ({
          sku: v.sku || row.sku,
          label: v.label || "Tiêu chuẩn",
          price: Number(v.price) || Number(row.price) || 0,
          stock: Number(v.stock) || 0
        })) : [{ sku: row.sku, label: "Tiêu chuẩn", price: Number(row.price) || 0, stock: Number(row.stock) || 0 }],
        status: row.status || "active"
      };
    });

    return new Response(JSON.stringify({
      ok: true,
      storeId,
      settings: {
        ...(settings || {
          store_id: storeId,
          store_name: "Cửa hàng " + storeId,
          hotline: "",
          zalo: "",
          email: "",
          address: "",
          theme_color: "#e11d48"
        }),
        builder_hero: studioHero,
        builder_header: studioHeader,
        builder_features: studioFeatures,
        builder_testimonials: studioTestimonials
      },
      categories: categories.results || [],
      products: formattedProducts,
      syncedAt: new Date().toISOString()
    }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
    });
  }

  // 2. Categories CRUD
  if (pathname === "/api/tenant/categories") {
    if (method === "GET") {
      const res = await env.DB.prepare(`
        SELECT c.*, (SELECT COUNT(*) FROM tenant_products p WHERE p.category_id = c.id AND p.store_id = c.store_id) as product_count
        FROM tenant_categories c
        WHERE c.store_id = ?
        ORDER BY c.display_order ASC, c.created_at ASC
      `).bind(storeId).all();
      return new Response(JSON.stringify({ ok: true, categories: res.results || [] }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (method === "DELETE") {
      const catId = url.searchParams.get("id");
      if (!catId) {
        return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Thiếu id danh mục cần xóa." }), { status: 400 });
      }
      const auth = await verifyStoreAccess(request, env, storeId, getSessionFn);
      if (!auth.ok) {
        return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
          status: auth.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }
      await env.DB.prepare("DELETE FROM tenant_categories WHERE id = ? AND store_id = ?").bind(catId, storeId).run();
      await env.DB.prepare("UPDATE tenant_products SET category_id = NULL WHERE category_id = ? AND store_id = ?").bind(catId, storeId).run();
      return new Response(JSON.stringify({ ok: true, message: "Đã xóa danh mục thành công.", id: catId }), { status: 200 });
    }

    if (method === "POST") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const catObj = (body.category && typeof body.category === "object") ? body.category : body;
      const targetStore = (catObj.storeId || body.storeId || storeId).trim().toLowerCase();
      const auth = await verifyStoreAccess(request, env, targetStore, getSessionFn);
      if (!auth.ok) {
        return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
          status: auth.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }

      const name = (catObj.name || body.name || "").trim();
      if (!name) {
        return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Tên danh mục không được để trống." }), { status: 400 });
      }
      const rawSlug = (catObj.slug || body.slug || name).trim().toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const slug = rawSlug || ("cat-" + Date.now());
      const id = catObj.id || body.id || ("cat-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      const icon = (catObj.icon || body.icon || "fa-solid fa-folder").trim();
      const desc = (catObj.desc || body.desc || "").trim();
      const displayOrder = Number(catObj.sortOrder || catObj.displayOrder || catObj.display_order || body.displayOrder || body.sortOrder) || 0;
      const now = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO tenant_categories (id, store_id, name, slug, icon, image, desc, display_order, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
        ON CONFLICT (id) DO UPDATE SET name = excluded.name, icon = excluded.icon, desc = excluded.desc, display_order = excluded.display_order, updated_at = excluded.updated_at
      `).bind(id, targetStore, name, slug, icon, "", desc, displayOrder, now, now).run();

      return new Response(JSON.stringify({ ok: true, id, name, slug, icon, storeId: targetStore }), {
        status: 201,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }
  }

  // Delete / Update Category (Path Param)
  const catDelMatch = /^\/api\/tenant\/categories\/([^/]+)$/.exec(pathname);
  if (catDelMatch) {
    const catId = catDelMatch[1];
    const auth = await verifyStoreAccess(request, env, storeId, getSessionFn);
    if (!auth.ok && (method === "DELETE" || method === "PUT")) {
      return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
        status: auth.status,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM tenant_categories WHERE id = ? AND store_id = ?").bind(catId, storeId).run();
      await env.DB.prepare("UPDATE tenant_products SET category_id = NULL WHERE category_id = ? AND store_id = ?").bind(catId, storeId).run();
      return new Response(JSON.stringify({ ok: true, message: "Đã xóa danh mục thành công." }), { status: 200 });
    }
    if (method === "PUT") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const name = (body.name || "").trim();
      const icon = (body.icon || "fa-solid fa-folder").trim();
      const desc = (body.desc || "").trim();
      const displayOrder = Number(body.displayOrder) || 0;
      const now = new Date().toISOString();
      await env.DB.prepare(`
        UPDATE tenant_categories SET name = ?, icon = ?, desc = ?, display_order = ?, updated_at = ?
        WHERE id = ? AND store_id = ?
      `).bind(name, icon, desc, displayOrder, now, catId, storeId).run();
      return new Response(JSON.stringify({ ok: true, id: catId, name }), { status: 200 });
    }
  }

  // 3. Products CRUD
  if (pathname === "/api/tenant/products") {
    if (method === "DELETE") {
      const prodId = url.searchParams.get("id");
      if (!prodId) {
        return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Thiếu id sản phẩm cần xóa." }), { status: 400 });
      }
      const auth = await verifyStoreAccess(request, env, storeId, getSessionFn);
      if (!auth.ok) {
        return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
          status: auth.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }
      await env.DB.prepare("DELETE FROM tenant_products WHERE id = ? AND store_id = ?").bind(prodId, storeId).run();
      return new Response(JSON.stringify({ ok: true, message: "Đã xóa sản phẩm thành công.", id: prodId }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (method === "GET") {
      const catId = url.searchParams.get("categoryId");
      let query = "SELECT p.*, c.name as category_name FROM tenant_products p LEFT JOIN tenant_categories c ON c.id = p.category_id WHERE p.store_id = ?";
      const params = [storeId];
      if (catId) {
        query += " AND p.category_id = ?";
        params.push(catId);
      }
      query += " ORDER BY p.created_at DESC";
      const stmt = env.DB.prepare(query);
      const res = await stmt.bind(...params).all();

      const sanitizedList = (res.results || []).map(row => {
        let variants = [];
        try { variants = JSON.parse(row.variants_json || "[]"); } catch {}
        return {
          id: row.id,
          name: row.name,
          slug: row.slug,
          brand: row.brand || "",
          badge: row.badge || "",
          desc: row.desc || "",
          image: row.image || "",
          price: Number(row.price) || 0,
          compare_price: Number(row.compare_price) || 0,
          stock: Number(row.stock) || 0,
          sku: row.sku || "",
          category_id: row.category_id,
          category_name: row.category_name,
          product_type: row.product_type || "general",
          selling_mode: row.selling_mode || "listed",
          price_display_text: row.price_display_text || "",
          attributes: (() => { try { return JSON.parse(row.attributes_json || "[]"); } catch { return []; } })(),
          b2b_quote_enabled: Number(row.b2b_quote_enabled) || 0,
          b2b_quote_note: row.b2b_quote_note || "",
          variants,
          status: row.status || "active"
        };
      });

      return new Response(JSON.stringify({ ok: true, products: sanitizedList }), { status: 200 });
    }

    if (method === "POST") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const targetStore = (body.storeId || storeId).trim().toLowerCase();
      const auth = await verifyStoreAccess(request, env, targetStore, getSessionFn);
      if (!auth.ok) {
        return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
          status: auth.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }

      const name = (body.name || "").trim();
      if (!name) return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Tên sản phẩm không được để trống." }), { status: 400 });

      const id = body.id || ("PRD-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      let categoryId = body.categoryId || body.category_id || null;
      if (!categoryId && (body.category || body.categoryName || body.category_name)) {
        const catName = String(body.category || body.categoryName || body.category_name).trim();
        if (catName) {
          const found = await env.DB.prepare("SELECT id FROM tenant_categories WHERE store_id = ? AND (LOWER(name) = LOWER(?) OR id = ?)").bind(targetStore, catName, catName).first();
          if (found) {
            categoryId = found.id;
          } else {
            // Auto-create category if missing
            const newCatId = "cat_" + Date.now().toString(36);
            const newCatSlug = catName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
            const nowTime = new Date().toISOString();
            await env.DB.prepare(`
              INSERT OR IGNORE INTO tenant_categories (id, store_id, name, slug, icon, image, desc, display_order, is_active, created_at, updated_at)
              VALUES (?, ?, ?, ?, 'fa-solid fa-folder', '', '', 99, 1, ?, ?)
            `).bind(newCatId, targetStore, catName, newCatSlug, nowTime, nowTime).run().catch(() => {});
            categoryId = newCatId;
          }
        }
      }
      const rawSlug = (body.slug || name).trim().toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const slug = rawSlug || ("prod-" + Date.now());
      const brand = (body.brand || "").trim();
      const badge = (body.badge || "").trim();
      const desc = (body.desc || "").trim();
      const image = (body.image || "").trim();
      const price = Number(body.price) || 0;
      const comparePrice = Number(body.comparePrice || body.compare_price) || 0;
      const stock = Number(body.stock) || 0;
      const sku = (body.sku || ("SKU-" + slug.slice(0, 10).toUpperCase() + "-" + Math.floor(Math.random() * 899 + 100))).trim();
      const variantsJson = JSON.stringify(body.variants && body.variants.length ? body.variants : [{ sku, label: "Tiêu chuẩn", price, stock }]);
      const productType = (body.product_type || body.productType || "general").trim();
      const sellingMode = (body.selling_mode || body.sellingMode || "listed").trim();
      const priceDisplayText = (body.price_display_text || body.priceDisplayText || "").trim();
      let attributesJson = "[]";
      if (Array.isArray(body.attributes)) {
        attributesJson = JSON.stringify(body.attributes);
      } else if (typeof body.attributes === "string" && body.attributes.trim()) {
        attributesJson = body.attributes.trim();
      } else if (typeof body.attributes_json === "string" && body.attributes_json.trim()) {
        attributesJson = body.attributes_json.trim();
      }
      const b2bQuoteEnabled = (body.b2b_quote_enabled || body.b2bQuoteEnabled) ? 1 : 0;
      const b2bQuoteNote = (body.b2b_quote_note || body.b2bQuoteNote || "").trim();
      const now = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO tenant_products (
          id, store_id, category_id, name, slug, brand, badge, desc, image, images_json,
          price, compare_price, stock, sku, variants_json, status,
          product_type, selling_mode, price_display_text, attributes_json, b2b_quote_enabled, b2b_quote_note,
          created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO UPDATE SET
          category_id = excluded.category_id,
          name = excluded.name,
          brand = excluded.brand,
          badge = excluded.badge,
          desc = excluded.desc,
          image = excluded.image,
          images_json = excluded.images_json,
          price = excluded.price,
          compare_price = excluded.compare_price,
          stock = excluded.stock,
          sku = excluded.sku,
          variants_json = excluded.variants_json,
          product_type = excluded.product_type,
          selling_mode = excluded.selling_mode,
          price_display_text = excluded.price_display_text,
          attributes_json = excluded.attributes_json,
          b2b_quote_enabled = excluded.b2b_quote_enabled,
          b2b_quote_note = excluded.b2b_quote_note,
          updated_at = excluded.updated_at
      `).bind(
        id, targetStore, categoryId, name, slug, brand, badge, desc, image, JSON.stringify(image ? [image] : []),
        price, comparePrice, stock, sku, variantsJson,
        productType, sellingMode, priceDisplayText, attributesJson, b2bQuoteEnabled, b2bQuoteNote,
        now, now
      ).run();

      return new Response(JSON.stringify({ ok: true, id, name, categoryId, price, stock, sku, storeId: targetStore }), {
        status: 201,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }
  }

  // Update / Delete single product
  const prodMatch = /^\/api\/tenant\/products\/([^/]+)$/.exec(pathname);
  if (prodMatch) {
    const prodId = prodMatch[1];
    const auth = await verifyStoreAccess(request, env, storeId, getSessionFn);
    if (!auth.ok && (method === "DELETE" || method === "PUT")) {
      return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
        status: auth.status,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM tenant_products WHERE id = ? AND store_id = ?").bind(prodId, storeId).run();
      return new Response(JSON.stringify({ ok: true, message: "Đã xóa sản phẩm thành công." }), { status: 200 });
    }
    if (method === "PUT") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const name = (body.name || "").trim();
      let categoryId = body.categoryId || body.category_id || null;
      if (!categoryId && (body.category || body.categoryName || body.category_name)) {
        const catName = String(body.category || body.categoryName || body.category_name).trim();
        if (catName) {
          const found = await env.DB.prepare("SELECT id FROM tenant_categories WHERE store_id = ? AND (LOWER(name) = LOWER(?) OR id = ?)").bind(targetStore, catName, catName).first();
          if (found) {
            categoryId = found.id;
          } else {
            // Auto-create category if missing
            const newCatId = "cat_" + Date.now().toString(36);
            const newCatSlug = catName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
            const nowTime = new Date().toISOString();
            await env.DB.prepare(`
              INSERT OR IGNORE INTO tenant_categories (id, store_id, name, slug, icon, image, desc, display_order, is_active, created_at, updated_at)
              VALUES (?, ?, ?, ?, 'fa-solid fa-folder', '', '', 99, 1, ?, ?)
            `).bind(newCatId, targetStore, catName, newCatSlug, nowTime, nowTime).run().catch(() => {});
            categoryId = newCatId;
          }
        }
      }
      const brand = (body.brand || "").trim();
      const badge = (body.badge || "").trim();
      const desc = (body.desc || "").trim();
      const image = (body.image || "").trim();
      const price = Number(body.price) || 0;
      const comparePrice = Number(body.comparePrice || body.compare_price) || 0;
      const stock = Number(body.stock) || 0;
      const sku = (body.sku || "").trim();
      const variantsJson = JSON.stringify(body.variants && body.variants.length ? body.variants : [{ sku, label: "Tiêu chuẩn", price, stock }]);
      const productType = (body.product_type || body.productType || "general").trim();
      const sellingMode = (body.selling_mode || body.sellingMode || "listed").trim();
      const priceDisplayText = (body.price_display_text || body.priceDisplayText || "").trim();
      let attributesJson = "[]";
      if (Array.isArray(body.attributes)) {
        attributesJson = JSON.stringify(body.attributes);
      } else if (typeof body.attributes === "string" && body.attributes.trim()) {
        attributesJson = body.attributes.trim();
      } else if (typeof body.attributes_json === "string" && body.attributes_json.trim()) {
        attributesJson = body.attributes_json.trim();
      }
      const b2bQuoteEnabled = (body.b2b_quote_enabled || body.b2bQuoteEnabled) ? 1 : 0;
      const b2bQuoteNote = (body.b2b_quote_note || body.b2bQuoteNote || "").trim();
      const now = new Date().toISOString();

      await env.DB.prepare(`
        UPDATE tenant_products SET
          category_id = ?, name = ?, brand = ?, badge = ?, desc = ?, image = ?,
          price = ?, compare_price = ?, stock = ?, sku = ?, variants_json = ?,
          product_type = ?, selling_mode = ?, price_display_text = ?, attributes_json = ?,
          b2b_quote_enabled = ?, b2b_quote_note = ?,
          updated_at = ?
        WHERE id = ? AND store_id = ?
      `).bind(
        categoryId, name, brand, badge, desc, image,
        price, comparePrice, stock, sku, variantsJson,
        productType, sellingMode, priceDisplayText, attributesJson,
        b2bQuoteEnabled, b2bQuoteNote,
        now,
        prodId, storeId
      ).run();

      return new Response(JSON.stringify({ ok: true, id: prodId, name }), { status: 200 });
    }
  }

  // 4. Inventory Inflow API (Immutable Ledger & Idempotency)
  if (pathname === "/api/tenant/inventory/inflow" && method === "POST") {
    let body;
    try { body = await request.json(); } catch { body = {}; }
    const targetStore = (body.storeId || storeId).trim().toLowerCase();
    const auth = await verifyStoreAccess(request, env, targetStore, getSessionFn);
    if (!auth.ok) {
      return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
        status: auth.status,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    const sku = (body.sku || "").trim();
    const qty = Math.floor(Number(body.qty) || 0);
    const unitCost = Math.max(0, Math.floor(Number(body.unit_cost_vnd) || 0));
    const idempotencyKey = (body.idempotency_key || body.idempotencyKey || "").trim();
    const note = (body.note || "").trim();

    if (!sku) {
      return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Mã SKU không được để trống." }), { status: 400 });
    }
    if (qty <= 0) {
      return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Số lượng nhập kho phải lớn hơn 0." }), { status: 400 });
    }
    if (!idempotencyKey) {
      return new Response(JSON.stringify({ ok: false, error: "MISSING_IDEMPOTENCY_KEY", message: "Yêu cầu cung cấp idempotency_key để chống ghi trùng lặp giao dịch." }), { status: 400 });
    }

    // Check idempotency in ledger
    const existing = await env.DB.prepare(
      "SELECT * FROM inventory_ledgers WHERE store_id = ? AND idempotency_key = ?"
    ).bind(targetStore, idempotencyKey).first();

    if (existing) {
      return new Response(JSON.stringify({
        ok: true,
        replayed: true,
        message: "Giao dịch đã được ghi nhận trước đó (Idempotent Replay).",
        transaction: existing
      }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    // Find product
    const product = await env.DB.prepare(
      "SELECT * FROM tenant_products WHERE store_id = ? AND sku = ?"
    ).bind(targetStore, sku).first();

    if (!product) {
      return new Response(JSON.stringify({ ok: false, error: "NOT_FOUND", message: `Không tìm thấy sản phẩm có SKU '${sku}' trong cửa hàng.` }), { status: 404 });
    }

    const currentStock = Number(product.stock) || 0;
    const currentWac = Number(product.weighted_avg_cost || product.cost_price) || 0;
    const nextStock = currentStock + qty;
    const nextWac = nextStock > 0 ? Math.round(((currentStock * currentWac) + (qty * unitCost)) / nextStock) : unitCost;

    const ledgerId = "led-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const now = new Date().toISOString();

    // Insert immutable ledger
    await env.DB.prepare(`
      INSERT INTO inventory_ledgers (id, store_id, sku, movement_type, qty_change, unit_cost_vnd, running_stock, weighted_avg_cost_vnd, idempotency_key, note, created_at)
      VALUES (?, ?, ?, 'inward', ?, ?, ?, ?, ?, ?, ?)
    `).bind(ledgerId, targetStore, sku, qty, unitCost, nextStock, nextWac, idempotencyKey, note, now).run();

    // Atomic update product stock & cost
    let variants = [];
    try { variants = JSON.parse(product.variants_json || "[]"); } catch {}
    let updatedVariants = false;
    if (Array.isArray(variants)) {
      variants.forEach(v => {
        if (v && (v.sku === sku || !v.sku)) {
          v.stock = (Number(v.stock) || 0) + qty;
          updatedVariants = true;
        }
      });
    }

    await env.DB.prepare(`
      UPDATE tenant_products
      SET stock = stock + ?, cost_price = ?, weighted_avg_cost = ?, variants_json = ?, updated_at = ?
      WHERE id = ? AND store_id = ?
    `).bind(qty, nextWac, nextWac, updatedVariants ? JSON.stringify(variants) : product.variants_json, now, product.id, targetStore).run();

    return new Response(JSON.stringify({
      ok: true,
      replayed: false,
      message: "Nhập kho thành công và đã ghi sổ giao dịch bất biến.",
      transaction: {
        id: ledgerId,
        store_id: targetStore,
        sku,
        movement_type: "inward",
        qty_change: qty,
        unit_cost_vnd: unitCost,
        previous_stock: currentStock,
        running_stock: nextStock,
        weighted_avg_cost_vnd: nextWac,
        idempotency_key: idempotencyKey,
        note,
        created_at: now
      }
    }), {
      status: 201,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }

  // 5. Tenant Settings
  if (pathname === "/api/tenant/settings") {
    if (method === "GET") {
      const row = await env.DB.prepare("SELECT * FROM tenant_store_settings WHERE store_id = ?").bind(storeId).first();
      return new Response(JSON.stringify({ ok: true, settings: row || {} }), { status: 200 });
    }
    if (method === "POST" || method === "PUT") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const targetStore = (body.storeId || storeId).trim().toLowerCase();
      const auth = await verifyStoreAccess(request, env, targetStore, getSessionFn);
      if (!auth.ok) {
        return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
          status: auth.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }

      const storeName = (body.storeName || body.store_name || "Shop Hồng Tỏ Thân Thiện").trim();
      const logo = (body.logo || "").trim();
      const banner = (body.banner || "").trim();
      const hotline = (body.hotline || "").trim();
      const zalo = (body.zalo || "").trim();
      const email = (body.email || "").trim();
      const address = (body.address || "").trim();
      const themeColor = (body.themeColor || body.theme_color || "#e11d48").trim();
      const bankName = (body.bankName || body.bank_name || "VietinBank").trim();
      const bankAccountNo = (body.bankAccountNo || body.bank_account_no || "0903178339").trim();
      const bankAccountName = (body.bankAccountName || body.bank_account_name || "HỒNG TỎ").trim();
      const bankBin = (body.bankBin || body.bank_bin || "970436").trim();
      const now = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO tenant_store_settings (store_id, store_name, logo, banner, hotline, zalo, email, address, subdomain, theme_color, bank_name, bank_account_no, bank_account_name, bank_bin, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(store_id) DO UPDATE SET
          store_name = excluded.store_name,
          logo = excluded.logo,
          banner = excluded.banner,
          hotline = excluded.hotline,
          zalo = excluded.zalo,
          email = excluded.email,
          address = excluded.address,
          theme_color = excluded.theme_color,
          bank_name = excluded.bank_name,
          bank_account_no = excluded.bank_account_no,
          bank_account_name = excluded.bank_account_name,
          bank_bin = excluded.bank_bin,
          updated_at = excluded.updated_at
      `).bind(targetStore, storeName, logo, banner, hotline, zalo, email, address, targetStore, themeColor, bankName, bankAccountNo, bankAccountName, bankBin, now).run();

      return new Response(JSON.stringify({ ok: true, storeId: targetStore, storeName, hotline, zalo, bankName, bankAccountNo }), { status: 200 });
    }
  }

  // 6. B2B Quotes Management & Public Request
  if (pathname === "/api/tenant/b2b-quotes" || pathname === "/api/public/b2b-quotes") {
    if (method === "POST") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const targetStore = (body.storeId || storeId).trim().toLowerCase();
      const customerName = (body.customerName || body.name || "").trim();
      const customerPhone = (body.customerPhone || body.phone || "").trim();
      if (!customerName || !customerPhone) {
        return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Vui lòng nhập họ tên và số điện thoại liên hệ." }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }
      const quoteId = "QUOTE-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      const now = new Date().toISOString();
      await env.DB.prepare(`
        INSERT INTO b2b_quote_requests (
          id, store_id, product_id, product_name, sku, customer_name, customer_phone,
          customer_email, organization_name, quantity, need_vat, notes, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?, ?)
      `).bind(
        quoteId,
        targetStore,
        body.productId || "",
        body.productName || "Yêu cầu báo giá",
        body.sku || "",
        customerName,
        customerPhone,
        (body.customerEmail || body.email || "").trim(),
        (body.organizationName || body.orgName || "").trim(),
        Number(body.quantity) || 1,
        body.needVat ? 1 : 0,
        (body.notes || body.note || "").trim(),
        now,
        now
      ).run();

      return new Response(JSON.stringify({
        ok: true,
        id: quoteId,
        message: "Yêu cầu báo giá đã được ghi nhận thành công! Shop sẽ liên hệ với bạn trong thời gian sớm nhất."
      }), {
        status: 201,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (method === "GET") {
      const auth = await verifyStoreAccess(request, env, storeId, getSessionFn);
      if (!auth.ok) {
        return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
          status: auth.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }
      const rows = await env.DB.prepare(`
        SELECT * FROM b2b_quote_requests WHERE store_id = ? ORDER BY created_at DESC LIMIT 100
      `).bind(storeId).all();
      return new Response(JSON.stringify({ ok: true, quotes: rows.results || [] }), {
        status: 200,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }

    if (method === "PATCH" || method === "PUT") {
      const auth = await verifyStoreAccess(request, env, storeId, getSessionFn);
      if (!auth.ok) {
        return new Response(JSON.stringify({ ok: false, error: auth.error, message: auth.message }), {
          status: auth.status,
          headers: { "Content-Type": "application/json; charset=utf-8" }
        });
      }
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const quoteId = (body.id || url.searchParams.get("id") || "").trim();
      const status = (body.status || "NEW").trim().toUpperCase();
      if (!quoteId) {
        return new Response(JSON.stringify({ ok: false, error: "VALIDATION_ERROR", message: "Thiếu mã yêu cầu báo giá." }), { status: 400 });
      }
      const now = new Date().toISOString();
      await env.DB.prepare(`
        UPDATE b2b_quote_requests SET status = ?, updated_at = ? WHERE id = ? AND store_id = ?
      `).bind(status, now, quoteId, storeId).run();
      return new Response(JSON.stringify({ ok: true, id: quoteId, status }), { status: 200 });
    }
  }

  return new Response(JSON.stringify({ ok: false, error: "NOT_FOUND", message: "Endpoint catalog không tồn tại." }), {
    status: 404,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

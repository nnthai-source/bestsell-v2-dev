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
      updated_at TEXT NOT NULL
    );
  `).run();
}

export async function seedShopHongToIfNeeded(db, storeId = "shophongto") {
  if (!db) return;
  const countRow = await db.prepare("SELECT COUNT(*) as c FROM tenant_categories WHERE store_id = ?").bind(storeId).first();
  const settingsRow = await db.prepare("SELECT store_id FROM tenant_store_settings WHERE store_id = ?").bind(storeId).first();
  if ((countRow && countRow.c > 0) || settingsRow) return;

  const now = new Date().toISOString();
  // 1. Settings
  await db.prepare(`
    INSERT OR REPLACE INTO tenant_store_settings (store_id, store_name, logo, banner, hotline, zalo, email, address, subdomain, theme_color, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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

export async function handleCommerceCatalogApi(request, env, url) {
  if (!env?.DB) {
    return new Response(JSON.stringify({ ok: false, error: "DB_UNAVAILABLE", message: "Chưa kết nối cơ sở dữ liệu." }), {
      status: 503,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }

  await ensureCommerceCatalogTables(env.DB);

  const pathname = url.pathname;
  const method = request.method.toUpperCase();
  const storeId = (url.searchParams.get("storeId") || "shophongto").trim().toLowerCase();

  // Auto seed default for shophongto on first call
  if (storeId === "shophongto") {
    await seedShopHongToIfNeeded(env.DB, "shophongto");
  }

  // 1. GET full catalog for store
  if (pathname === "/api/tenant/catalog" && (method === "GET" || method === "HEAD")) {
    const settings = await env.DB.prepare("SELECT * FROM tenant_store_settings WHERE store_id = ?").bind(storeId).first();
    let studioHero = null;
    let studioHeader = null;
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

    const formattedProducts = (products.results || []).map(row => {
      let variants = [];
      try { variants = JSON.parse(row.variants_json || "[]"); } catch {}
      let images = [];
      try { images = JSON.parse(row.images_json || "[]"); } catch {}
      return {
        ...row,
        variants: variants.length ? variants : [{ sku: row.sku, label: "Tiêu chuẩn", price: row.price, stock: row.stock }],
        images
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
        builder_header: studioHeader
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

    if (method === "POST") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const name = (body.name || "").trim();
      if (!name) {
        return new Response(JSON.stringify({ ok: false, error: "Tên danh mục không được để trống." }), { status: 400 });
      }
      const rawSlug = (body.slug || name).trim().toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const slug = rawSlug || ("cat-" + Date.now());
      const id = body.id || ("cat-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      const icon = (body.icon || "fa-solid fa-folder").trim();
      const desc = (body.desc || "").trim();
      const displayOrder = Number(body.displayOrder) || 0;
      const now = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO tenant_categories (id, store_id, name, slug, icon, image, desc, display_order, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
        ON CONFLICT (id) DO UPDATE SET name = excluded.name, icon = excluded.icon, desc = excluded.desc, display_order = excluded.display_order, updated_at = excluded.updated_at
      `).bind(id, storeId, name, slug, icon, "", desc, displayOrder, now, now).run();

      return new Response(JSON.stringify({ ok: true, id, name, slug, icon, storeId }), {
        status: 201,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }
  }

  // Delete Category
  const catDelMatch = /^\/api\/tenant\/categories\/([^/]+)$/.exec(pathname);
  if (catDelMatch) {
    const catId = catDelMatch[1];
    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM tenant_categories WHERE id = ? AND store_id = ?").bind(catId, storeId).run();
      // Detach category from products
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
        return new Response(JSON.stringify({ ok: false, error: "Thiếu id sản phẩm cần xóa." }), { status: 400 });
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
      return new Response(JSON.stringify({ ok: true, products: res.results || [] }), { status: 200 });
    }

    if (method === "POST") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const name = (body.name || "").trim();
      if (!name) return new Response(JSON.stringify({ ok: false, error: "Tên sản phẩm không được để trống." }), { status: 400 });

      const id = body.id || ("PRD-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      const categoryId = body.categoryId || body.category_id || null;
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
      const now = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO tenant_products (id, store_id, category_id, name, slug, brand, badge, desc, image, images_json, price, compare_price, stock, sku, variants_json, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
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
          updated_at = excluded.updated_at
      `).bind(
        id, storeId, categoryId, name, slug, brand, badge, desc, image, JSON.stringify(image ? [image] : []),
        price, comparePrice, stock, sku, variantsJson, now, now
      ).run();

      return new Response(JSON.stringify({ ok: true, id, name, categoryId, price, stock, sku, storeId }), {
        status: 201,
        headers: { "Content-Type": "application/json; charset=utf-8" }
      });
    }
  }

  // Update / Delete single product
  const prodMatch = /^\/api\/tenant\/products\/([^/]+)$/.exec(pathname);
  if (prodMatch) {
    const prodId = prodMatch[1];
    if (method === "DELETE") {
      await env.DB.prepare("DELETE FROM tenant_products WHERE id = ? AND store_id = ?").bind(prodId, storeId).run();
      return new Response(JSON.stringify({ ok: true, message: "Đã xóa sản phẩm thành công." }), { status: 200 });
    }
    if (method === "PUT") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const name = (body.name || "").trim();
      const categoryId = body.categoryId || body.category_id || null;
      const brand = (body.brand || "").trim();
      const badge = (body.badge || "").trim();
      const desc = (body.desc || "").trim();
      const image = (body.image || "").trim();
      const price = Number(body.price) || 0;
      const comparePrice = Number(body.comparePrice || body.compare_price) || 0;
      const stock = Number(body.stock) || 0;
      const sku = (body.sku || "").trim();
      const variantsJson = JSON.stringify(body.variants && body.variants.length ? body.variants : [{ sku, label: "Tiêu chuẩn", price, stock }]);
      const now = new Date().toISOString();

      await env.DB.prepare(`
        UPDATE tenant_products SET
          category_id = ?, name = ?, brand = ?, badge = ?, desc = ?, image = ?,
          price = ?, compare_price = ?, stock = ?, sku = ?, variants_json = ?, updated_at = ?
        WHERE id = ? AND store_id = ?
      `).bind(
        categoryId, name, brand, badge, desc, image,
        price, comparePrice, stock, sku, variantsJson, now,
        prodId, storeId
      ).run();

      return new Response(JSON.stringify({ ok: true, id: prodId, name }), { status: 200 });
    }
  }

  // 4. Tenant Settings
  if (pathname === "/api/tenant/settings") {
    if (method === "GET") {
      const row = await env.DB.prepare("SELECT * FROM tenant_store_settings WHERE store_id = ?").bind(storeId).first();
      return new Response(JSON.stringify({ ok: true, settings: row || {} }), { status: 200 });
    }
    if (method === "POST" || method === "PUT") {
      let body;
      try { body = await request.json(); } catch { body = {}; }
      const storeName = (body.storeName || body.store_name || "Shop Hồng Tỏ Thân Thiện").trim();
      const logo = (body.logo || "").trim();
      const banner = (body.banner || "").trim();
      const hotline = (body.hotline || "").trim();
      const zalo = (body.zalo || "").trim();
      const email = (body.email || "").trim();
      const address = (body.address || "").trim();
      const themeColor = (body.themeColor || body.theme_color || "#e11d48").trim();
      const now = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO tenant_store_settings (store_id, store_name, logo, banner, hotline, zalo, email, address, subdomain, theme_color, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(store_id) DO UPDATE SET
          store_name = excluded.store_name,
          logo = excluded.logo,
          banner = excluded.banner,
          hotline = excluded.hotline,
          zalo = excluded.zalo,
          email = excluded.email,
          address = excluded.address,
          theme_color = excluded.theme_color,
          updated_at = excluded.updated_at
      `).bind(storeId, storeName, logo, banner, hotline, zalo, email, address, storeId, themeColor, now).run();

      return new Response(JSON.stringify({ ok: true, storeId, storeName, hotline, zalo }), { status: 200 });
    }
  }

  return new Response(JSON.stringify({ ok: false, error: "NOT_FOUND", message: "Endpoint catalog không tồn tại." }), {
    status: 404,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

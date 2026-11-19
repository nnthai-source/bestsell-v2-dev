// BestSell V2 — iPhone Staging Cloudflare Worker (ESM + D1 + Assets)
// 100% fake staging data only; zero production secrets, DNS, or real payments.

const COOKIE_NAME = "bs_staging_sid";
const MAX_BODY_BYTES = 65536;
const SESSION_TTL_SECONDS = 43200; // 12 hours
const DELIVERY_FEE_VND = 30000;

const PICKUP_POINTS = {
  "mocvi-farm": [
    {
      id: "mocvi-q1",
      label: "Mộc Vị Farm – Điểm bán Quận 1 (128 Đường Lá Xanh, P. Bến Thành, TP.HCM [Giả lập])",
    },
    {
      id: "mocvi-q3",
      label: "Mộc Vị Farm – Kho vườn Thảo Mộc (45 Đường Hoa Nhãn, P. Võ Thị Sáu, TP.HCM [Giả lập])",
    },
  ],
  "aurasleep-demo": [
    {
      id: "aura-showroom",
      label: "AuraSleep Demo – Showroom Mẫu (88 Đường Mây Trắng, TP.HCM [Giả lập])",
    },
  ],
};

const LOCAL_DEFAULT_PASSWORDS = new Set([
  "MocVi@Staging2026",
  "Aura@Staging2026",
  "Editor@Staging2026",
]);

const STORE_META = {
  "mocvi-farm": {
    storeId: "mocvi-farm",
    storeName: "Mộc Vị Farm & Pantry",
    prefix: "MV",
  },
  "aurasleep-demo": {
    storeId: "aurasleep-demo",
    storeName: "AuraSleep Demo Store",
    prefix: "AS",
  },
};

const CATALOGS = {
  "mocvi-farm": {
    "MV-GT-250": { sku: "MV-GT-250", productName: "Giấm táo mèo lên men tự nhiên", variantLabel: "250ml", priceVnd: 95000 },
    "MV-GT-500": { sku: "MV-GT-500", productName: "Giấm táo mèo lên men tự nhiên", variantLabel: "500ml", priceVnd: 165000 },
    "MV-GT-1L":  { sku: "MV-GT-1L",  productName: "Giấm táo mèo lên men tự nhiên", variantLabel: "1 Lít", priceVnd: 290000 },
    "MV-MO-500": { sku: "MV-MO-500", productName: "Mật ong hoa nhãn rừng nguyên chất", variantLabel: "Hũ 500ml", priceVnd: 240000 },
    "MV-MO-1L":  { sku: "MV-MO-1L",  productName: "Mật ong hoa nhãn rừng nguyên chất", variantLabel: "Chai 1 Lít", priceVnd: 430000 },
    "MV-MC-250": { sku: "MV-MC-250", productName: "Mãng cầu xiêm sấy dẻo tách hạt", variantLabel: "Túi 250g", priceVnd: 120000 },
    "MV-MC-500": { sku: "MV-MC-500", productName: "Mãng cầu xiêm sấy dẻo tách hạt", variantLabel: "Hộp 500g", priceVnd: 225000 },
    "MV-CB-3":   { sku: "MV-CB-3",   productName: "Hộp quà nông sản Gia đình Xanh", variantLabel: "Set 3 món", priceVnd: 490000 },
    "MV-CB-5":   { sku: "MV-CB-5",   productName: "Hộp quà nông sản Gia đình Xanh", variantLabel: "Set 5 món VIP", priceVnd: 790000 },
  },
  "aurasleep-demo": {
    "AS-GOI-STD": { sku: "AS-GOI-STD", productName: "Gối công thái học AuraSleep", variantLabel: "Tiêu chuẩn", priceVnd: 690000 },
  },
};

const ACCOUNT_DEFS = [
  {
    id: "usr-mocvi-owner",
    email: "owner.mocvi@staging.local",
    name: "Chủ shop Mộc Vị (Staging)",
    role: "tenant_owner",
    storeId: "mocvi-farm",
    storeName: "Mộc Vị Farm & Pantry",
    envKey: "BESTSELL_OWNER_MOCVI_PASSWORD",
  },
  {
    id: "usr-aura-owner",
    email: "owner.aurasleep@staging.local",
    name: "Chủ shop AuraSleep (Staging)",
    role: "tenant_owner",
    storeId: "aurasleep-demo",
    storeName: "AuraSleep Demo Store",
    envKey: "BESTSELL_OWNER_AURASLEEP_PASSWORD",
  },
  {
    id: "usr-mocvi-editor",
    email: "editor.mocvi@staging.local",
    name: "Biên tập viên Mộc Vị (Staging)",
    role: "content_editor",
    storeId: "mocvi-farm",
    storeName: "Mộc Vị Farm & Pantry",
    envKey: "BESTSELL_EDITOR_MOCVI_PASSWORD",
  },
];

function baseSecurityHeaders() {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "same-origin",
    "X-Robots-Tag": "noindex, nofollow",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  };
}

function jsonResponse(status, payload, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...baseSecurityHeaders(),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      ...extraHeaders,
    },
  });
}

function errorResponse(status, code, message) {
  return jsonResponse(status, { ok: false, code, error: message });
}

function toHex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

function generateTokenHex(byteLen = 32) {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  return toHex(buf);
}

async function sha256Bytes(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

function constantTimeEqualBytes(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function constantTimeEqualText(a, b) {
  const [ha, hb] = await Promise.all([sha256Bytes(String(a ?? "")), sha256Bytes(String(b ?? ""))]);
  return constantTimeEqualBytes(ha, hb);
}

function validateEnvPasswords(env) {
  const resolved = new Map();
  const seenValues = new Set();

  for (const acc of ACCOUNT_DEFS) {
    const raw = env?.[acc.envKey];
    const val = typeof raw === "string" ? raw.trim() : "";
    if (!val || val.length < 12) {
      return {
        ok: false,
        error: `Thiếu hoặc không đạt độ dài tối thiểu (>= 12 ký tự) cho biến môi trường ${acc.envKey}.`,
      };
    }
    if (LOCAL_DEFAULT_PASSWORDS.has(val)) {
      return {
        ok: false,
        error: `Biến môi trường ${acc.envKey} không được dùng lại mật khẩu mặc định của bản local 8095.`,
      };
    }
    if (seenValues.has(val)) {
      return {
        ok: false,
        error: "Các tài khoản demo trên HTTPS phải có mật khẩu riêng biệt khác nhau.",
      };
    }
    seenValues.add(val);
    resolved.set(acc.email.toLowerCase(), { ...acc, password: val });
  }

  return { ok: true, accounts: resolved };
}

function extractSessionToken(request) {
  const cookieHeader = request.headers.get("Cookie") || "";
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const name = trimmed.slice(0, eq).trim();
    if (name === COOKIE_NAME) {
      return trimmed.slice(eq + 1).trim();
    }
  }
  return null;
}

async function readJsonBody(request) {
  const contentLength = Number(request.headers.get("Content-Length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { error: errorResponse(413, "PAYLOAD_TOO_LARGE", "Dữ liệu gửi lên vượt quá giới hạn cho phép.") };
  }
  let raw = "";
  try {
    raw = await request.text();
  } catch {
    return { error: errorResponse(400, "INVALID_JSON", "Không thể đọc dữ liệu JSON.") };
  }
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return { error: errorResponse(413, "PAYLOAD_TOO_LARGE", "Dữ liệu gửi lên vượt quá giới hạn cho phép.") };
  }
  if (!raw.trim()) {
    return { error: errorResponse(400, "EMPTY_BODY", "Thiếu dữ liệu JSON.") };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { error: errorResponse(400, "INVALID_JSON", "Dữ liệu JSON phải là đối tượng hợp lệ.") };
    }
    return { body: parsed };
  } catch {
    return { error: errorResponse(400, "INVALID_JSON", "Dữ liệu JSON không hợp lệ.") };
  }
}

function trimMax(val, maxLen) {
  const s = typeof val === "string" ? val.trim() : "";
  return s.length <= maxLen ? s : s.slice(0, maxLen);
}

function formatDateYmd(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function rowToOrder(row) {
  let items = [];
  try {
    items = JSON.parse(row.items_json || "[]");
  } catch {
    items = [];
  }
  const totalVnd = Number(row.total_vnd || 0);
  const shippingFeeVnd = Number(row.shipping_fee_vnd || 0);
  const rawSubtotal = Number(row.subtotal_vnd || 0);
  const subtotalVnd = rawSubtotal > 0 ? rawSubtotal : Math.max(0, totalVnd - shippingFeeVnd);
  const fulfillmentMethod = row.fulfillment_method === "delivery" ? "delivery" : "pickup";
  const pickupPointId = row.pickup_point_id || "";
  const pickupPointLabel = row.pickup_point_label || "";
  const deliveryAddress = row.delivery_address || "";

  return {
    orderCode: row.order_code,
    storeId: row.store_id,
    storeName: row.store_name,
    status: row.status,
    paymentMethod: row.payment_method,
    subtotalVnd,
    shippingFeeVnd,
    totalVnd,
    totalQty: Number(row.total_qty),
    fulfillmentMethod,
    pickupPointId,
    pickupPointLabel,
    deliveryAddress,
    items,
    customer: {
      name: row.customer_name,
      phone: row.customer_phone,
      note: row.customer_note || "",
    },
    createdAt: row.created_at,
    isTestOrder: Boolean(row.is_test_order),
  };
}

function sessionUserView(s) {
  return {
    id: s.user_id,
    email: s.email,
    name: s.name,
    role: s.role,
    storeId: s.store_id,
    storeName: s.store_name,
  };
}

async function getAuthenticatedSession(request, env) {
  const token = extractSessionToken(request);
  if (!token || !env?.DB) return null;

  const row = await env.DB
    .prepare("SELECT token, user_id, email, name, role, store_id, store_name, created_at, expires_at FROM staging_sessions WHERE token = ?")
    .bind(token)
    .first();

  if (!row) return null;

  const expMs = Date.parse(row.expires_at);
  if (Number.isFinite(expMs) && expMs < Date.now()) {
    await env.DB.prepare("DELETE FROM staging_sessions WHERE token = ?").bind(token).run();
    return null;
  }

  return row;
}

async function requireOwnerSession(request, env) {
  const session = await getAuthenticatedSession(request, env);
  if (!session) {
    return { error: errorResponse(401, "UNAUTHENTICATED", "Cần đăng nhập tài khoản Chủ shop để xem đơn hàng.") };
  }
  if (session.role !== "tenant_owner") {
    return {
      error: errorResponse(
        403,
        "FORBIDDEN_ROLE",
        "Tài khoản không có vai trò Chủ shop (tenant_owner), không được phép xem đơn hàng."
      ),
    };
  }
  return { session };
}

async function handleCreateOrder(request, env, storeId) {
  if (!env?.DB) {
    return errorResponse(503, "DB_UNAVAILABLE", "Chưa kết nối cơ sở dữ liệu D1 (DB).");
  }
  const meta = STORE_META[storeId];
  const catalog = CATALOGS[storeId];
  if (!meta || !catalog) {
    return errorResponse(404, "STORE_NOT_FOUND", "Cửa hàng không tồn tại trên staging.");
  }

  const { body, error } = await readJsonBody(request);
  if (error) return error;

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
    return errorResponse(400, "INVALID_ITEMS", "Giỏ hàng phải có từ 1 đến 50 dòng sản phẩm hợp lệ.");
  }

  const normalizedItems = [];
  let subtotalVnd = 0;
  let totalQty = 0;

  for (const rawItem of body.items) {
    if (!rawItem || typeof rawItem !== "object") {
      return errorResponse(400, "INVALID_ITEM", "Dữ liệu sản phẩm không hợp lệ.");
    }
    const sku = typeof rawItem.sku === "string" ? rawItem.sku.trim().toUpperCase() : "";
    const qty = Number.parseInt(String(rawItem.qty ?? ""), 10);

    if (!sku || !catalog[sku]) {
      return errorResponse(400, "UNKNOWN_SKU", `SKU không thuộc danh mục cửa hàng: ${sku}`);
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      return errorResponse(400, "INVALID_QTY", "Số lượng sản phẩm phải từ 1 đến 99.");
    }

    const catItem = catalog[sku];
    const lineTotalVnd = catItem.priceVnd * qty;
    normalizedItems.push({
      sku: catItem.sku,
      name: catItem.productName,
      label: catItem.variantLabel,
      unitPriceVnd: catItem.priceVnd,
      qty,
      lineTotalVnd,
    });
    subtotalVnd += lineTotalVnd;
    totalQty += qty;
  }

  // Validate fulfillment method & compute shipping fee server-side (backward compatible with legacy clients)
  const rawMethod = body.fulfillmentMethod == null ? "" : String(body.fulfillmentMethod).trim().toLowerCase();
  const fulfillmentMethod = rawMethod === "" ? "pickup" : rawMethod;
  if (fulfillmentMethod !== "pickup" && fulfillmentMethod !== "delivery") {
    return errorResponse(400, "INVALID_FULFILLMENT_METHOD", "Phương thức nhận hàng chỉ chấp nhận 'pickup' hoặc 'delivery'.");
  }

  const storePickupPoints = PICKUP_POINTS[storeId] || [];
  let shippingFeeVnd = 0;
  let pickupPointId = "";
  let pickupPointLabel = "";
  let deliveryAddress = "";

  if (fulfillmentMethod === "pickup") {
    const requestedPointId = typeof body.pickupPointId === "string" ? body.pickupPointId.trim() : "";
    const chosenPoint = requestedPointId
      ? storePickupPoints.find((pt) => pt.id === requestedPointId)
      : storePickupPoints[0];
    if (!chosenPoint) {
      return errorResponse(400, "INVALID_PICKUP_POINT", "Điểm nhận hàng không hợp lệ cho cửa hàng này.");
    }
    shippingFeeVnd = 0;
    pickupPointId = chosenPoint.id;
    pickupPointLabel = chosenPoint.label;
    deliveryAddress = "";
  } else {
    const addr = trimMax(body.deliveryAddress, 240);
    if (!addr || addr.length < 6) {
      return errorResponse(
        400,
        "MISSING_DELIVERY_ADDRESS",
        "Vui lòng nhập địa chỉ giao hàng đầy đủ (tối thiểu 6 ký tự) khi chọn Giao tận nơi."
      );
    }
    shippingFeeVnd = DELIVERY_FEE_VND;
    pickupPointId = "";
    pickupPointLabel = "";
    deliveryAddress = addr;
  }

  const totalVnd = subtotalVnd + shippingFeeVnd;

  const customerName = trimMax(body.customerName, 120) || "Khách thử nghiệm Mộc Vị";
  const customerPhone = trimMax(body.customerPhone, 30) || "0900 111 222";
  const customerNote = trimMax(body.customerNote, 240);
  const paymentMethod = trimMax(body.paymentMethod, 40) || "COD_MOCK";

  const now = new Date();
  const createdAt = now.toISOString();
  const codePrefix = `${meta.prefix}-${formatDateYmd(now)}-`;
  const itemsJson = JSON.stringify(normalizedItems);

  let orderCode = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    const latest = await env.DB
      .prepare("SELECT order_code FROM staging_orders WHERE order_code LIKE ? ORDER BY order_code DESC LIMIT 1")
      .bind(`${codePrefix}%`)
      .first();

    let seq = 0;
    if (latest?.order_code && latest.order_code.startsWith(codePrefix)) {
      const parsed = Number.parseInt(latest.order_code.slice(codePrefix.length), 10);
      if (Number.isInteger(parsed) && parsed > 0) seq = parsed;
    }
    const candidate = `${codePrefix}${String(seq + 1 + attempt).padStart(4, "0")}`;

    try {
      await env.DB
        .prepare(
          "INSERT INTO staging_orders (order_code, store_id, store_name, status, payment_method, subtotal_vnd, shipping_fee_vnd, total_vnd, total_qty, fulfillment_method, pickup_point_id, pickup_point_label, delivery_address, items_json, customer_name, customer_phone, customer_note, created_at, is_test_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)"
        )
        .bind(
          candidate,
          storeId,
          meta.storeName,
          "NEW_TEST_ORDER",
          paymentMethod,
          subtotalVnd,
          shippingFeeVnd,
          totalVnd,
          totalQty,
          fulfillmentMethod,
          pickupPointId,
          pickupPointLabel,
          deliveryAddress,
          itemsJson,
          customerName,
          customerPhone,
          customerNote,
          createdAt
        )
        .run();
      orderCode = candidate;
      break;
    } catch (err) {
      const msg = String(err?.message || "");
      if (attempt < 3 && msg.toLowerCase().includes("unique")) {
        continue;
      }
      throw err;
    }
  }

  if (!orderCode) {
    return errorResponse(500, "ORDER_CODE_CONFLICT", "Không thể tạo mã đơn hàng duy nhất.");
  }

  const created = {
    orderCode,
    storeId,
    storeName: meta.storeName,
    status: "NEW_TEST_ORDER",
    paymentMethod,
    subtotalVnd,
    shippingFeeVnd,
    totalVnd,
    totalQty,
    fulfillmentMethod,
    pickupPointId,
    pickupPointLabel,
    deliveryAddress,
    items: normalizedItems,
    customer: {
      name: customerName,
      phone: customerPhone,
      note: customerNote,
    },
    createdAt,
    isTestOrder: true,
  };

  return jsonResponse(201, {
    ok: true,
    message: "Đã tạo đơn thử thành công và lưu trên D1 staging.",
    order: created,
  });
}

async function handleLogin(request, env) {
  if (!env?.DB) {
    return errorResponse(503, "DB_UNAVAILABLE", "Chưa kết nối cơ sở dữ liệu D1 (DB).");
  }
  const envCheck = validateEnvPasswords(env);
  if (!envCheck.ok) {
    return errorResponse(503, "ENV_NOT_CONFIGURED", envCheck.error);
  }

  const { body, error } = await readJsonBody(request);
  if (error) return error;

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return errorResponse(400, "MISSING_CREDENTIALS", "Vui lòng nhập đầy đủ email và mật khẩu staging.");
  }

  const account = envCheck.accounts.get(email);
  if (!account) {
    return errorResponse(401, "INVALID_CREDENTIALS", "Email hoặc mật khẩu staging không đúng.");
  }

  const matched = await constantTimeEqualText(password, account.password);
  if (!matched) {
    return errorResponse(401, "INVALID_CREDENTIALS", "Email hoặc mật khẩu staging không đúng.");
  }

  const token = generateTokenHex(32);
  const now = new Date();
  const createdAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();

  await env.DB
    .prepare(
      "INSERT INTO staging_sessions (token, user_id, email, name, role, store_id, store_name, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .bind(token, account.id, account.email, account.name, account.role, account.storeId, account.storeName, createdAt, expiresAt)
    .run();

  const cookie = `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${SESSION_TTL_SECONDS}`;
  return jsonResponse(
    200,
    {
      ok: true,
      user: {
        id: account.id,
        email: account.email,
        name: account.name,
        role: account.role,
        storeId: account.storeId,
        storeName: account.storeName,
      },
    },
    { "Set-Cookie": cookie }
  );
}

async function handleLogout(request, env) {
  const token = extractSessionToken(request);
  if (token && env?.DB) {
    await env.DB.prepare("DELETE FROM staging_sessions WHERE token = ?").bind(token).run();
  }
  const clearCookie = `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0`;
  return jsonResponse(200, { ok: true }, { "Set-Cookie": clearCookie });
}

async function handleApi(request, env, url) {
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (path === "/api/health") {
    if (method !== "GET") return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
    const envCheck = validateEnvPasswords(env);
    return jsonResponse(200, {
      ok: true,
      mode: "sites-worker-esm",
      httpsMode: true,
      secureCookie: true,
      d1Bound: Boolean(env?.DB),
      authEnvConfigured: envCheck.ok,
      time: new Date().toISOString(),
    });
  }

  if (path === "/api/auth/login") {
    if (method !== "POST") return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
    return handleLogin(request, env);
  }

  if (path === "/api/auth/logout") {
    if (method !== "POST") return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
    return handleLogout(request, env);
  }

  if (path === "/api/auth/me") {
    if (method !== "GET") return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
    const session = await getAuthenticatedSession(request, env);
    if (!session) {
      return errorResponse(401, "UNAUTHENTICATED", "Chưa đăng nhập phiên staging.");
    }
    return jsonResponse(200, { ok: true, authenticated: true, user: sessionUserView(session) });
  }

  if (path.startsWith("/api/public/stores/")) {
    const parts = path.slice("/api/public/stores/".length).split("/").filter(Boolean);
    if (parts.length === 2) {
      const storeId = decodeURIComponent(parts[0]).trim().toLowerCase();
      const sub = parts[1].toLowerCase();
      if (sub === "catalog" && method === "GET") {
        const meta = STORE_META[storeId];
        const catalog = CATALOGS[storeId];
        if (!meta || !catalog) {
          return errorResponse(404, "STORE_NOT_FOUND", "Không tìm thấy cửa hàng staging.");
        }
        return jsonResponse(200, {
          ok: true,
          storeId,
          storeName: meta.storeName,
          items: Object.values(catalog),
          fulfillmentOptions: {
            pickup: { feeVnd: 0, points: PICKUP_POINTS[storeId] || [] },
            delivery: { feeVnd: DELIVERY_FEE_VND, addressRequired: true },
          },
        });
      }
      if (sub === "orders" && method === "POST") {
        return handleCreateOrder(request, env, storeId);
      }
    }
    return errorResponse(404, "NOT_FOUND", "Không tìm thấy endpoint công khai.");
  }

  if (path.startsWith("/api/stores/")) {
    const parts = path.slice("/api/stores/".length).split("/").filter(Boolean);
    if (parts.length === 2 && parts[1].toLowerCase() === "orders") {
      if (method !== "GET") return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
      const requestedStoreId = decodeURIComponent(parts[0]).trim().toLowerCase();
      const { session, error } = await requireOwnerSession(request, env);
      if (error) return error;
      if (session.store_id !== requestedStoreId) {
        return errorResponse(
          403,
          "CROSS_TENANT_FORBIDDEN",
          "Truy cập bị chặn: tài khoản chủ shop chỉ được xem đơn hàng thuộc cửa hàng của mình."
        );
      }
      const queryResult = await env.DB
        .prepare("SELECT * FROM staging_orders WHERE store_id = ? ORDER BY created_at DESC, id DESC")
        .bind(session.store_id)
        .all();
      const orders = (queryResult?.results || []).map(rowToOrder);
      return jsonResponse(200, {
        ok: true,
        storeId: session.store_id,
        storeName: session.store_name,
        owner: sessionUserView(session),
        orders,
      });
    }
  }

  if (path === "/api/orders") {
    if (method !== "GET") return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
    const { session, error } = await requireOwnerSession(request, env);
    if (error) return error;
    const requestedStore = (url.searchParams.get("storeId") || "").trim().toLowerCase();
    if (requestedStore && requestedStore !== session.store_id) {
      return errorResponse(
        403,
        "CROSS_TENANT_FORBIDDEN",
        "Truy cập bị chặn: không được truy vấn đơn hàng của cửa hàng khác."
      );
    }
    const queryResult = await env.DB
      .prepare("SELECT * FROM staging_orders WHERE store_id = ? ORDER BY created_at DESC, id DESC")
      .bind(session.store_id)
      .all();
    const orders = (queryResult?.results || []).map(rowToOrder);
    return jsonResponse(200, {
      ok: true,
      storeId: session.store_id,
      storeName: session.store_name,
      owner: sessionUserView(session),
      orders,
    });
  }

  if (path.startsWith("/api/orders/")) {
    if (method !== "GET") return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
    const { session, error } = await requireOwnerSession(request, env);
    if (error) return error;
    const orderCode = decodeURIComponent(path.slice("/api/orders/".length)).trim();
    const row = await env.DB
      .prepare("SELECT * FROM staging_orders WHERE order_code = ?")
      .bind(orderCode)
      .first();
    if (!row) {
      return errorResponse(404, "ORDER_NOT_FOUND", "Không tìm thấy mã đơn hàng.");
    }
    if (row.store_id !== session.store_id) {
      return errorResponse(403, "CROSS_TENANT_FORBIDDEN", "Truy cập bị chặn: mã đơn này thuộc cửa hàng khác.");
    }
    return jsonResponse(200, { ok: true, order: rowToOrder(row) });
  }

  return errorResponse(404, "NOT_FOUND", "API endpoint không tồn tại.");
}

async function handleStatic(request, env, url) {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    return errorResponse(405, "METHOD_NOT_ALLOWED", "Phương thức HTTP không được hỗ trợ.");
  }

  const p = url.pathname;
  if (p === "/" || p === "/saas-ui" || p === "/saas-ui/") {
    return Response.redirect(new URL("/saas-ui/index.html", url.origin), 302);
  }
  if (p === "/mocvi" || p === "/mocvi/") {
    return Response.redirect(new URL("/saas-ui/demos/ecommerce/index.html", url.origin), 302);
  }
  if (p === "/admin" || p === "/admin/") {
    return Response.redirect(new URL("/saas-ui/tenant-admin.html?tab=orders", url.origin), 302);
  }

  if (env?.ASSETS && typeof env.ASSETS.fetch === "function") {
    const assetResp = await env.ASSETS.fetch(request);
    const headers = new Headers(assetResp.headers);
    for (const [k, v] of Object.entries(baseSecurityHeaders())) {
      headers.set(k, v);
    }
    return new Response(assetResp.body, {
      status: assetResp.status,
      statusText: assetResp.statusText,
      headers,
    });
  }

  return new Response("Not Found", {
    status: 404,
    headers: {
      ...baseSecurityHeaders(),
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

export default {
  async fetch(request, env, ctx) {
    void ctx;
    try {
      const url = new URL(request.url);
      if (url.pathname.startsWith("/api/")) {
        return await handleApi(request, env, url);
      }
      return await handleStatic(request, env, url);
    } catch (err) {
      return errorResponse(
        500,
        "INTERNAL_ERROR",
        `Lỗi xử lý Worker staging: ${err instanceof Error ? err.message : "unknown"}`
      );
    }
  },
};

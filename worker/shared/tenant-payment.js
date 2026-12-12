/**
 * Per-tenant payment settings (COD / VietQR), idempotent legacy migration,
 * role-scoped masking, and immutable order payment instruction snapshots.
 */

export const VN_BANKS = Object.freeze([
  { bin: "970436", code: "VCB", shortName: "Vietcombank", name: "Ngân hàng TMCP Ngoại thương Việt Nam" },
  { bin: "970415", code: "ICB", shortName: "VietinBank", name: "Ngân hàng TMCP Công thương Việt Nam" },
  { bin: "970418", code: "BIDV", shortName: "BIDV", name: "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam" },
  { bin: "970405", code: "VBA", shortName: "Agribank", name: "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam" },
  { bin: "970407", code: "TCB", shortName: "Techcombank", name: "Ngân hàng TMCP Kỹ thương Việt Nam" },
  { bin: "970422", code: "MB", shortName: "MBBank", name: "Ngân hàng TMCP Quân đội" },
  { bin: "970416", code: "ACB", shortName: "ACB", name: "Ngân hàng TMCP Á Châu" },
  { bin: "970432", code: "VPB", shortName: "VPBank", name: "Ngân hàng TMCP Việt Nam Thịnh Vượng" },
  { bin: "970423", code: "TPB", shortName: "TPBank", name: "Ngân hàng TMCP Tiên Phong" },
  { bin: "970403", code: "STB", shortName: "Sacombank", name: "Ngân hàng TMCP Sài Gòn Thương Tín" },
  { bin: "970437", code: "HDB", shortName: "HDBank", name: "Ngân hàng TMCP Phát triển TP. Hồ Chí Minh" },
  { bin: "970441", code: "VIB", shortName: "VIB", name: "Ngân hàng TMCP Quốc tế Việt Nam" },
  { bin: "970443", code: "SHB", shortName: "SHB", name: "Ngân hàng TMCP Sài Gòn - Hà Nội" },
  { bin: "970448", code: "OCB", shortName: "OCB", name: "Ngân hàng TMCP Phương Đông" },
  { bin: "970426", code: "MSB", shortName: "MSB", name: "Ngân hàng TMCP Hàng Hải" },
  { bin: "970440", code: "SEAB", shortName: "SeABank", name: "Ngân hàng TMCP Đông Nam Á" },
  { bin: "970431", code: "EIB", shortName: "Eximbank", name: "Ngân hàng TMCP Xuất Nhập khẩu Việt Nam" },
  { bin: "970449", code: "LPB", shortName: "LPBank", name: "Ngân hàng TMCP Lộc Phát Việt Nam" },
  { bin: "970428", code: "NAB", shortName: "Nam A Bank", name: "Ngân hàng TMCP Nam Á" },
  { bin: "970425", code: "ABB", shortName: "ABBANK", name: "Ngân hàng TMCP An Bình" },
  { bin: "970409", code: "BAB", shortName: "Bac A Bank", name: "Ngân hàng TMCP Bắc Á" },
  { bin: "970438", code: "BVB", shortName: "BaoViet Bank", name: "Ngân hàng TMCP Bảo Việt" },
  { bin: "970454", code: "VCCB", shortName: "BVBank", name: "Ngân hàng TMCP Bản Việt" },
  { bin: "546034", code: "CAKE", shortName: "CAKE by VPBank", name: "Ngân hàng số CAKE by VPBank" },
  { bin: "546035", code: "UBANK", shortName: "Ubank by VPBank", name: "Ngân hàng số Ubank by VPBank" },
  { bin: "963388", code: "TIMO", shortName: "Timo by BVBank", name: "Ngân hàng số Timo by BVBank" },
  { bin: "970452", code: "KLB", shortName: "KienLongBank", name: "Ngân hàng TMCP Kiên Long" },
  { bin: "970419", code: "NCB", shortName: "NCB", name: "Ngân hàng TMCP Quốc Dân" },
  { bin: "970430", code: "PGB", shortName: "PGBank", name: "Ngân hàng TMCP Thịnh vượng và Phát triển" },
  { bin: "970412", code: "PVCB", shortName: "PVcomBank", name: "Ngân hàng TMCP Đại Chúng Việt Nam" },
  { bin: "970400", code: "SGICB", shortName: "SaigonBank", name: "Ngân hàng TMCP Sài Gòn Công Thương" },
  { bin: "970427", code: "VAB", shortName: "VietABank", name: "Ngân hàng TMCP Việt Á" },
  { bin: "970433", code: "VIETBANK", shortName: "VietBank", name: "Ngân hàng TMCP Việt Nam Thương Tín" },
  { bin: "970424", code: "SHBVN", shortName: "Shinhan Bank", name: "Ngân hàng TNHH MTV Shinhan Việt Nam" },
  { bin: "970457", code: "WVN", shortName: "Woori Bank", name: "Ngân hàng TNHH MTV Woori Việt Nam" },
  { bin: "458761", code: "HSBC", shortName: "HSBC", name: "Ngân hàng TNHH MTV HSBC Việt Nam" },
  { bin: "970410", code: "SCVN", shortName: "Standard Chartered", name: "Ngân hàng TNHH MTV Standard Chartered Việt Nam" },
  { bin: "970439", code: "PBVN", shortName: "Public Bank", name: "Ngân hàng TNHH MTV Public Việt Nam" },
  { bin: "422589", code: "CIMB", shortName: "CIMB", name: "Ngân hàng TNHH MTV CIMB Việt Nam" },
  { bin: "970444", code: "CBB", shortName: "CBBank", name: "Ngân hàng Thương mại TNHH MTV Xây dựng Việt Nam" },
  { bin: "970408", code: "GPB", shortName: "GPBank", name: "Ngân hàng Thương mại TNHH MTV Dầu Khí Toàn Cầu" },
  { bin: "970414", code: "OCEANBANK", shortName: "MBV (OceanBank)", name: "Ngân hàng TNHH MTV Việt Nam Hiện Đại" },
  { bin: "970434", code: "IVB", shortName: "Indovina Bank", name: "Ngân hàng TNHH Indovina" },
  { bin: "970421", code: "VRB", shortName: "VRB", name: "Ngân hàng Liên doanh Việt - Nga" },
  { bin: "668888", code: "KBANK", shortName: "KBank", name: "Ngân hàng Đại chúng TNHH Kasikornbank" },
]);

const VN_BANK_BY_BIN = new Map(VN_BANKS.map((b) => [b.bin, b]));

export function findBankByBin(bin) {
  const clean = String(bin || "").trim();
  return VN_BANK_BY_BIN.get(clean) || null;
}

export function cleanBankAccountNo(raw) {
  return String(raw || "").replace(/\s+/g, "").trim();
}

export function last4BankAccount(accNo) {
  const clean = cleanBankAccountNo(accNo);
  if (!clean) return "";
  return clean.slice(-4);
}

export function maskBankAccountNo(accNo) {
  const clean = cleanBankAccountNo(accNo);
  if (!clean) return "";
  if (clean.length <= 4) return "••••";
  return "•••• " + clean.slice(-4);
}

export function hasCompleteBankDetails(settings) {
  const bin = String(settings?.bankBin ?? settings?.bank_bin ?? "").trim();
  const accNo = cleanBankAccountNo(settings?.bankAccountNo ?? settings?.bank_account_no ?? "");
  const accName = String(settings?.bankAccountName ?? settings?.bank_account_name ?? "").trim();
  return /^\d{6}$/.test(bin) && /^[A-Za-z0-9]{6,25}$/.test(accNo) && accName.length >= 2;
}

export function defaultTenantPaymentSettings(storeId) {
  return {
    storeId: String(storeId || "").trim().toLowerCase(),
    configured: false,
    codEnabled: true,
    vietqrEnabled: false,
    showBankInFooter: true,
    bankBin: "",
    bankName: "",
    bankAccountNo: "",
    bankAccountNoMasked: "",
    bankAccountName: "",
    legacyNeedsConfirmation: false,
    updatedBy: null,
    updatedAt: null,
  };
}

export async function ensureTenantPaymentTables(db) {
  if (!db) return false;
  try {
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS tenant_payment_settings (
        store_id TEXT PRIMARY KEY,
        cod_enabled INTEGER NOT NULL DEFAULT 1 CHECK (cod_enabled IN (0, 1)),
        vietqr_enabled INTEGER NOT NULL DEFAULT 0 CHECK (vietqr_enabled IN (0, 1)),
        show_bank_in_footer INTEGER NOT NULL DEFAULT 1 CHECK (show_bank_in_footer IN (0, 1)),
        bank_bin TEXT NOT NULL DEFAULT '',
        bank_name TEXT NOT NULL DEFAULT '',
        bank_account_no TEXT NOT NULL DEFAULT '',
        bank_account_name TEXT NOT NULL DEFAULT '',
        legacy_needs_confirmation INTEGER NOT NULL DEFAULT 0 CHECK (legacy_needs_confirmation IN (0, 1)),
        updated_by TEXT,
        updated_at TEXT NOT NULL
      )
    `).run();
    await db.prepare(`
      CREATE TABLE IF NOT EXISTS staging_order_payment_snapshots (
        order_code TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        bank_bin TEXT NOT NULL DEFAULT '',
        bank_name TEXT NOT NULL DEFAULT '',
        bank_account_no TEXT NOT NULL DEFAULT '',
        bank_account_name TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      )
    `).run();
    await db.prepare(`
      CREATE INDEX IF NOT EXISTS idx_order_payment_snapshots_store
        ON staging_order_payment_snapshots (store_id, created_at DESC)
    `).run();
    return true;
  } catch {
    return false;
  }
}

/**
 * Idempotent PRAGMA-checked migration from legacy tenant_store_settings bank columns
 * into tenant_payment_settings. Never overwrites an existing tenant_payment_settings row.
 * Only verified tenant-owned legacy config (shophongto) is migrated as vietqr_enabled=1;
 * suspected copied or unverified legacy data is held with vietqr_enabled=0 and
 * legacy_needs_confirmation=1 until the store owner explicitly confirms it.
 */
export async function migrateLegacyTenantPayment(db, storeId = null) {
  if (!db) return { migrated: 0, skipped: 0 };
  const ready = await ensureTenantPaymentTables(db);
  if (!ready) return { migrated: 0, skipped: 0 };

  let cols = [];
  try {
    const info = await db.prepare("PRAGMA table_info(tenant_store_settings)").all();
    cols = (info?.results || []).map((c) => String(c.name || "").toLowerCase());
  } catch {
    return { migrated: 0, skipped: 0 };
  }

  const requiredCols = ["store_id", "bank_bin", "bank_name", "bank_account_no", "bank_account_name"];
  if (!requiredCols.every((c) => cols.includes(c))) {
    return { migrated: 0, skipped: 0 };
  }

  let legacyRows = [];
  try {
    if (storeId) {
      const target = String(storeId).trim().toLowerCase();
      const existing = await db.prepare("SELECT store_id FROM tenant_payment_settings WHERE store_id = ?").bind(target).first();
      if (existing) return { migrated: 0, skipped: 1 };
      const row = await db.prepare(
        "SELECT store_id, bank_bin, bank_name, bank_account_no, bank_account_name FROM tenant_store_settings WHERE store_id = ?"
      ).bind(target).first();
      if (row) legacyRows = [row];
    } else {
      const res = await db.prepare(
        "SELECT s.store_id, s.bank_bin, s.bank_name, s.bank_account_no, s.bank_account_name " +
        "FROM tenant_store_settings s " +
        "LEFT JOIN tenant_payment_settings p ON p.store_id = s.store_id " +
        "WHERE p.store_id IS NULL"
      ).all();
      legacyRows = res?.results || [];
    }
  } catch {
    return { migrated: 0, skipped: 0 };
  }

  let migrated = 0;
  let skipped = 0;
  const now = new Date().toISOString();

  for (const row of legacyRows) {
    const sid = String(row.store_id || "").trim().toLowerCase();
    if (!sid) {
      skipped++;
      continue;
    }
    const bankBin = String(row.bank_bin || "").trim();
    const bankNameRaw = String(row.bank_name || "").trim();
    const bankAccountNo = cleanBankAccountNo(row.bank_account_no || "");
    const bankAccountName = String(row.bank_account_name || "").trim();

    if (!bankBin && !bankNameRaw && !bankAccountNo && !bankAccountName) {
      skipped++;
      continue;
    }

    // Pure legacy clone of Shop Hồng Tỏ on an unrelated store: ignore completely (do not copy).
    const isPureHongToClone =
      sid !== "shophongto" &&
      bankAccountNo === "0903178339" &&
      bankBin === "970436" &&
      bankAccountName.toUpperCase() === "HỒNG TỎ";
    if (isPureHongToClone) {
      skipped++;
      continue;
    }

    const knownBank = findBankByBin(bankBin);
    // Always derive canonical bankName from BIN when BIN is known so display never contradicts QR.
    const bankName = knownBank ? knownBank.shortName : bankNameRaw;

    // Never auto-enable VietQR from legacy tenant_store_settings rows: legacy columns had
    // hardcoded seed defaults and lack verified proof of owner confirmation.
    // Keep COD enabled, VietQR disabled, and flag legacy_needs_confirmation = 1 until owner saves.
    const vietqrEnabled = 0;
    const legacyNeedsConfirmation = 1;
    const updatedBy = "legacy_migration_unconfirmed";

    try {
      const res = await db.prepare(`
        INSERT OR IGNORE INTO tenant_payment_settings (
          store_id, cod_enabled, vietqr_enabled, show_bank_in_footer,
          bank_bin, bank_name, bank_account_no, bank_account_name,
          legacy_needs_confirmation, updated_by, updated_at
        ) VALUES (?, 1, ?, 1, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        sid,
        vietqrEnabled,
        bankBin,
        bankName,
        bankAccountNo,
        bankAccountName,
        legacyNeedsConfirmation,
        updatedBy,
        now
      ).run();
      if (Number(res?.meta?.changes || 0) > 0) migrated++;
      else skipped++;
    } catch {
      skipped++;
    }
  }

  return { migrated, skipped };
}

export async function getEffectiveTenantPaymentSettings(db, storeId) {
  const sid = String(storeId || "").trim().toLowerCase();
  const fallback = defaultTenantPaymentSettings(sid);
  if (!db || !sid) return fallback;

  try {
    const ready = await ensureTenantPaymentTables(db);
    if (!ready) return fallback;
    let row = await db.prepare("SELECT * FROM tenant_payment_settings WHERE store_id = ?").bind(sid).first();
    if (!row) {
      await migrateLegacyTenantPayment(db, sid);
      row = await db.prepare("SELECT * FROM tenant_payment_settings WHERE store_id = ?").bind(sid).first();
    }
    if (!row) return fallback;

    const bankBin = String(row.bank_bin || "").trim();
    const knownBank = findBankByBin(bankBin);
    // Always prefer canonical bank name from NAPAS BIN so QR and displayed bank name never conflict.
    const bankName = knownBank ? knownBank.shortName : String(row.bank_name || "").trim();
    const bankAccountNo = cleanBankAccountNo(row.bank_account_no || "");
    const bankAccountName = String(row.bank_account_name || "").trim();
    const complete = Boolean(knownBank) && hasCompleteBankDetails({ bankBin, bankAccountNo, bankAccountName });
    const legacyNeedsConfirmation = Boolean(row.legacy_needs_confirmation);
    const codEnabled = Boolean(row.cod_enabled);
    const vietqrEnabled = Boolean(row.vietqr_enabled) && complete && !legacyNeedsConfirmation;
    const showBankInFooter = Boolean(row.show_bank_in_footer);

    return {
      storeId: sid,
      configured: true,
      codEnabled,
      vietqrEnabled,
      showBankInFooter,
      bankBin,
      bankName,
      bankAccountNo,
      bankAccountNoMasked: maskBankAccountNo(bankAccountNo),
      bankAccountName,
      legacyNeedsConfirmation,
      updatedBy: row.updated_by || null,
      updatedAt: row.updated_at || null,
    };
  } catch {
    return fallback;
  }
}

export function toPublicPaymentSettings(effective) {
  const codEnabled = effective ? Boolean(effective.codEnabled) : true;
  const canUseVietqr = Boolean(
    effective &&
    effective.vietqrEnabled &&
    !effective.legacyNeedsConfirmation &&
    hasCompleteBankDetails(effective)
  );
  if (!canUseVietqr) {
    return {
      codEnabled,
      vietqrEnabled: false,
      showBankInFooter: false,
      bankBin: "",
      bankName: "",
      bankAccountNo: "",
      bankAccountName: "",
    };
  }
  return {
    codEnabled,
    vietqrEnabled: true,
    showBankInFooter: Boolean(effective.showBankInFooter),
    bankBin: effective.bankBin,
    bankName: effective.bankName,
    bankAccountNo: effective.bankAccountNo,
    bankAccountName: effective.bankAccountName,
  };
}

export function toRoleScopedAdminPaymentSettings(effective, canEditPayment) {
  const base = effective || defaultTenantPaymentSettings("");
  return {
    storeId: base.storeId,
    configured: Boolean(base.configured),
    codEnabled: Boolean(base.codEnabled),
    vietqrEnabled: Boolean(base.vietqrEnabled),
    showBankInFooter: Boolean(base.showBankInFooter),
    bankBin: base.bankBin || "",
    bankName: base.bankName || "",
    bankAccountNo: canEditPayment ? (base.bankAccountNo || "") : "",
    bankAccountNoMasked: base.bankAccountNoMasked || maskBankAccountNo(base.bankAccountNo || ""),
    bankAccountName: base.bankAccountName || "",
    legacyNeedsConfirmation: Boolean(base.legacyNeedsConfirmation),
    updatedBy: base.updatedBy || null,
    updatedAt: base.updatedAt || null,
  };
}

export function validatePaymentSettingsInput(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, status: 400, code: "INVALID_PAYLOAD", error: "Dữ liệu cấu hình nhận tiền không hợp lệ." };
  }
  const clearBank = body.clearBank === true;
  const codEnabled = body.codEnabled === undefined ? true : Boolean(body.codEnabled);
  const vietqrEnabled = clearBank ? false : Boolean(body.vietqrEnabled);
  const showBankInFooter = body.showBankInFooter === undefined ? true : Boolean(body.showBankInFooter);

  if (!codEnabled && !vietqrEnabled) {
    return {
      ok: false,
      status: 400,
      code: "NO_PAYMENT_METHOD_ENABLED",
      error: "Phải bật ít nhất một phương thức nhận tiền (COD hoặc chuyển khoản VietQR) để cửa hàng tiếp tục nhận đơn.",
    };
  }

  if (clearBank) {
    return {
      ok: true,
      value: {
        codEnabled: true,
        vietqrEnabled: false,
        showBankInFooter: false,
        bankBin: "",
        bankName: "",
        bankAccountNo: "",
        bankAccountName: "",
        clearedBank: true,
      },
    };
  }

  const bankBin = String(body.bankBin ?? body.bank_bin ?? "").trim();
  const bankAccountNo = cleanBankAccountNo(body.bankAccountNo ?? body.bank_account_no ?? "");
  const bankAccountName = String(body.bankAccountName ?? body.bank_account_name ?? "").replace(/\s+/g, " ").trim();
  const rawBankName = String(body.bankName ?? body.bank_name ?? "").trim();
  const knownBank = bankBin ? findBankByBin(bankBin) : null;
  const bankName = knownBank ? knownBank.shortName : rawBankName;

  if (vietqrEnabled) {
    if (!knownBank) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_BANK_BIN",
        error: "Vui lòng chọn ngân hàng hợp lệ từ danh sách để tạo mã VietQR chuẩn NAPAS.",
      };
    }
    if (!/^[A-Za-z0-9]{6,25}$/.test(bankAccountNo)) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_BANK_ACCOUNT_NO",
        error: "Số tài khoản ngân hàng phải gồm 6–25 ký tự chữ hoặc số, không chứa ký tự đặc biệt.",
      };
    }
    if (bankAccountName.length < 2 || bankAccountName.length > 100) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_BANK_ACCOUNT_NAME",
        error: "Tên chủ tài khoản phải dài từ 2 đến 100 ký tự.",
      };
    }
  } else {
    if (bankBin && !knownBank) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_BANK_BIN",
        error: "Ngân hàng đã chọn không hợp lệ.",
      };
    }
    if (bankAccountNo && !/^[A-Za-z0-9]{6,25}$/.test(bankAccountNo)) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_BANK_ACCOUNT_NO",
        error: "Số tài khoản ngân hàng phải gồm 6–25 ký tự chữ hoặc số.",
      };
    }
    if (bankAccountName && (bankAccountName.length < 2 || bankAccountName.length > 100)) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_BANK_ACCOUNT_NAME",
        error: "Tên chủ tài khoản phải dài từ 2 đến 100 ký tự.",
      };
    }
  }

  return {
    ok: true,
    value: {
      codEnabled,
      vietqrEnabled,
      showBankInFooter: vietqrEnabled ? showBankInFooter : false,
      bankBin,
      bankName,
      bankAccountNo,
      bankAccountName,
      clearedBank: !bankBin && !bankAccountNo && !bankAccountName,
    },
  };
}

export function normalizeOrderPaymentKind(rawMethod) {
  const norm = String(rawMethod || "").trim().toUpperCase();
  if (!norm || norm === "COD" || norm === "COD_MOCK") return "COD";
  if (norm === "VIETQR" || norm === "VIETQR_MOCK") return "VIETQR";
  return null;
}

export function buildOrderPaymentSnapshot(effective, methodKind) {
  if (methodKind === "VIETQR") {
    const bin = String(effective?.bankBin || "").trim();
    const knownBank = findBankByBin(bin);
    return {
      paymentMethod: "VIETQR",
      bankBin: bin,
      bankName: knownBank ? knownBank.shortName : (effective?.bankName || ""),
      bankAccountNo: effective?.bankAccountNo || "",
      bankAccountName: effective?.bankAccountName || "",
    };
  }
  return {
    paymentMethod: "COD",
    bankBin: "",
    bankName: "",
    bankAccountNo: "",
    bankAccountName: "",
  };
}

export function snapshotRowToInstructions(row) {
  if (!row) return null;
  const method = normalizeOrderPaymentKind(row.payment_method) || row.payment_method;
  if (method === "VIETQR" && row.bank_bin && row.bank_account_no && row.bank_account_name) {
    const knownBank = findBankByBin(row.bank_bin);
    return {
      method: "VIETQR",
      bankBin: row.bank_bin,
      bankName: knownBank ? knownBank.shortName : (row.bank_name || ""),
      bankAccountNo: row.bank_account_no,
      bankAccountName: row.bank_account_name,
    };
  }
  return {
    method: "COD",
    bankBin: "",
    bankName: "",
    bankAccountNo: "",
    bankAccountName: "",
  };
}

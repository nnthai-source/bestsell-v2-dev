import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(process.argv[2] || process.cwd());
const worker = (await import(pathToFileURL(join(ROOT, "worker/index.js")))).default;

const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON;");
const drizzleDir = join(ROOT, "drizzle");
const journal = JSON.parse(readFileSync(join(drizzleDir, "meta/_journal.json"), "utf8"));
for (const { tag } of journal.entries) {
  db.exec(readFileSync(join(drizzleDir, tag + ".sql"), "utf8"));
}

const env = {
  DB: {
    prepare(sql) {
      return {
        bind(...args) {
          const stmt = db.prepare(sql);
          return {
            first: async () => stmt.get(...args) ?? null,
            all: async () => ({ results: stmt.all(...args) }),
            run: async () => stmt.run(...args),
          };
        },
      };
    },
  },
  BESTSELL_OWNER_MOCVI_PASSWORD: "OwnerMocVi!AuthTest2026",
  BESTSELL_OWNER_AURASLEEP_PASSWORD: "OwnerAura!AuthTest2026",
  BESTSELL_EDITOR_MOCVI_PASSWORD: "EditorMocVi!AuthTest2026",
  BESTSELL_SALE1_MOCVI_PASSWORD: "Sale1MocVi!AuthTest2026",
  BESTSELL_SALE2_MOCVI_PASSWORD: "Sale2MocVi!AuthTest2026",
  BESTSELL_PLATFORM_ADMIN_PASSWORD: "PlatformAdmin!AuthTest2026",
};

const ORIGIN = "https://staging.bestsell.test";

async function req(path, { method = "GET", cookie = null, body = null, ua = "Chrome-Desktop-Test/125", ip = "203.0.113.10", extraHeaders = {}, envOverride = null } = {}) {
  const headers = {
    Origin: ORIGIN,
    "User-Agent": ua,
    "CF-Connecting-IP": ip,
    ...extraHeaders,
  };
  if (cookie) headers.Cookie = cookie;
  if (body !== null) headers["Content-Type"] = "application/json";
  return await worker.fetch(
    new Request(ORIGIN + path, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    }),
    envOverride ? { ...env, ...envOverride } : env,
    {}
  );
}

// Helper to compute real RFC 6238 TOTP code in tests (mirrors Google Authenticator)
async function generateTestTotp(base32Secret, nowMs = Date.now()) {
  const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = base32Secret.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0, value = 0;
  const out = [];
  for (const ch of clean) {
    value = (value << 5) | alpha.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push((value >>> bits) & 0xff);
    }
  }
  const keyBytes = new Uint8Array(out);
  const counter = Math.floor(nowMs / 1000 / 30);
  const msg = new Uint8Array(8);
  let c = counter;
  for (let i = 7; i >= 0; i--) { msg[i] = c & 0xff; c = Math.floor(c / 256); }
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const offset = hmac[hmac.length - 1] & 0x0f;
  const bin = ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16) | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);
  return String(bin % 1000000).padStart(6, "0");
}

function cookieFrom(res) {
  const raw = res.headers.get("set-cookie") || "";
  return raw.split(";")[0];
}

function tokenFromUrl(urlStr) {
  const u = new URL(urlStr);
  return u.searchParams.get("token");
}

// 1. Register User A & User B with DUPLICATE Vietnamese Alias (allowed!)
const regA = await req("/api/auth/register", {
  method: "POST",
  body: {
    email: "minh.anh@example.test",
    password: "StrongPass2026",
    alias: "Nguyễn Minh Anh",
    storeName: "Minh Anh Land",
    phone: "0909 111 222",
  },
});
assert.equal(regA.status, 201);
const regAData = await regA.json();
assert.equal(regAData.requiresEmailVerification, true);
const userAId = regAData.userId;

const regB = await req("/api/auth/register", {
  method: "POST",
  body: {
    email: "minh.anh.2@example.test",
    password: "StrongPass2026",
    alias: "Nguyễn Minh Anh", // Duplicate Vietnamese alias MUST be allowed
    storeName: "Minh Anh Decor",
  },
});
assert.equal(regB.status, 201, "Duplicate Vietnamese alias across distinct emails must be allowed");

// Verify PBKDF2-SHA256 hash stored (never plaintext)
const dbRowA = db.prepare("SELECT password_hash, email_verified_at FROM users WHERE id = ?").get(userAId);
assert.match(dbRowA.password_hash, /^pbkdf2_sha256\$100000\$[a-f0-9]{32}\$[a-f0-9]{64}$/);
assert.equal(dbRowA.email_verified_at, null);

// Login BEFORE email verification MUST be blocked (403)
const unverifiedLogin = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh@example.test", password: "StrongPass2026" },
});
assert.equal(unverifiedLogin.status, 403);
assert.equal((await unverifiedLogin.json()).code, "EMAIL_NOT_VERIFIED");

// Inspect Email #1 (verify_email) in outbox & verify DB only stores hashed token
const outboxA = (await (await req("/api/auth/staging-outbox?email=minh.anh@example.test")).json()).emails;
const verifyMail = outboxA.find(e => e.templateKey === "verify_email");
assert.ok(verifyMail && verifyMail.actionUrl, "Email #1 (verify_email) must be queued");
const rawVerifyToken = tokenFromUrl(verifyMail.actionUrl);
assert.match(rawVerifyToken, /^[a-f0-9]{64}$/);
const tokenRow = db.prepare("SELECT token_hash FROM auth_tokens WHERE email = ? AND purpose = 'verify_email'").get("minh.anh@example.test");
assert.notEqual(tokenRow.token_hash, rawVerifyToken, "Raw token must NEVER be stored in DB");

// Redeem verify token -> activates account & sends Email #2 (welcome)
const verRes = await req("/api/auth/verify-email", { method: "POST", body: { token: rawVerifyToken } });
assert.equal(verRes.status, 200);
// Single-use check: second redeem MUST fail
assert.equal((await req("/api/auth/verify-email", { method: "POST", body: { token: rawVerifyToken } })).status, 400);
const outboxAfterVer = (await (await req("/api/auth/staging-outbox?email=minh.anh@example.test")).json()).emails;
assert.ok(outboxAfterVer.some(e => e.templateKey === "welcome"), "Email #2 (welcome) must be queued after verification");

// 2. Alias login MUST be rejected; Email login MUST succeed
const aliasLogin = await req("/api/auth/login", {
  method: "POST",
  body: { email: "Nguyễn Minh Anh", password: "StrongPass2026" },
});
assert.equal(aliasLogin.status, 400);
assert.equal((await aliasLogin.json()).code, "EMAIL_REQUIRED_FOR_LOGIN");

const loginA1 = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh@example.test", password: "StrongPass2026" },
  ua: "Desktop-Chrome-1",
  ip: "203.0.113.10",
});
assert.equal(loginA1.status, 200);
const cookieA1 = cookieFrom(loginA1);
const loginA1Json = await loginA1.json();
assert.equal(loginA1Json.user.id, userAId);
assert.equal(loginA1Json.user.alias, "Nguyễn Minh Anh");

// Edit Vietnamese Alias without changing immutable user_id or login email
const patchProf = await req("/api/account/profile", {
  method: "PATCH",
  cookie: cookieA1,
  body: { alias: "Trần Minh Anh – BĐS", phone: "0909 888 777" },
});
assert.equal(patchProf.status, 200);
const profAfter = (await (await req("/api/account/profile", { cookie: cookieA1 })).json()).profile;
assert.equal(profAfter.id, userAId, "User ID must be immutable");
assert.equal(profAfter.email, "minh.anh@example.test");
assert.equal(profAfter.alias, "Trần Minh Anh – BĐS");

// 3. Multi-Store Membership: Owner MocVi invites User A -> Email #5 -> Accept -> Switch Store -> Block Cross-Tenant
const ownerLogin = await req("/api/auth/login", {
  method: "POST",
  body: { email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD },
});
assert.equal(ownerLogin.status, 200);
const ownerCookie = cookieFrom(ownerLogin);

const invRes = await req("/api/account/invites", {
  method: "POST",
  cookie: ownerCookie,
  body: { email: "minh.anh@example.test", role: "sales_agent" },
});
assert.equal(invRes.status, 201);
const outboxInv = (await (await req("/api/auth/staging-outbox?email=minh.anh@example.test")).json()).emails;
const inviteMail = outboxInv.find(e => e.templateKey === "staff_invite");
assert.ok(inviteMail && inviteMail.actionUrl, "Email #5 (staff_invite) must be queued");

const acceptRes = await req("/api/auth/accept-invite", {
  method: "POST",
  body: { token: tokenFromUrl(inviteMail.actionUrl) },
});
assert.equal(acceptRes.status, 200);

// User A switches active store to mocvi-farm (authorized) & fails on aurasleep-demo (cross-tenant blocked!)
const swOk = await req("/api/auth/switch-store", { method: "POST", cookie: cookieA1, body: { storeId: "mocvi-farm" } });
assert.equal(swOk.status, 200);
assert.equal((await swOk.json()).activeStore.role, "sales_agent");

const swDeny = await req("/api/auth/switch-store", { method: "POST", cookie: cookieA1, body: { storeId: "aurasleep-demo" } });
assert.equal(swDeny.status, 403);

// 4. Unusual Login Alert (Email #6) + Session Management
const loginA2 = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh@example.test", password: "StrongPass2026" },
  ua: "iPhone-Safari-18/Mobile",
  ip: "198.51.100.77",
});
assert.equal(loginA2.status, 200);
const cookieA2 = cookieFrom(loginA2);
const outboxUnusual = (await (await req("/api/auth/staging-outbox?email=minh.anh@example.test")).json()).emails;
assert.ok(outboxUnusual.some(e => e.templateKey === "unusual_login"), "Email #6 (unusual_login) must fire on new device/IP");

const sessionsBefore = (await (await req("/api/account/sessions", { cookie: cookieA2 })).json()).sessions;
assert.equal(sessionsBefore.length, 2);

// 5. Forgot Password (Anti-Enumeration) + Reset Password (Single-Use + Revokes ALL Old Sessions + Email #3 & #4)
const fpKnown = await req("/api/auth/forgot-password", { method: "POST", body: { email: "minh.anh@example.test" } });
const fpUnknown = await req("/api/auth/forgot-password", { method: "POST", body: { email: "nobody-here@example.test" } });
assert.equal(fpKnown.status, 200);
assert.equal(fpUnknown.status, 200);
assert.equal((await fpKnown.json()).message, (await fpUnknown.json()).message, "Forgot-password response must be identical to prevent account enumeration");

const outboxReset = (await (await req("/api/auth/staging-outbox?email=minh.anh@example.test")).json()).emails;
const resetMail = outboxReset.find(e => e.templateKey === "password_reset");
assert.ok(resetMail && resetMail.actionUrl, "Email #3 (password_reset) must be queued");
const rawResetToken = tokenFromUrl(resetMail.actionUrl);

const resetRes = await req("/api/auth/reset-password", {
  method: "POST",
  body: { token: rawResetToken, newPassword: "NewSecurePass2027" },
});
assert.equal(resetRes.status, 200);
// Replay reset token MUST fail
assert.equal((await req("/api/auth/reset-password", { method: "POST", body: { token: rawResetToken, newPassword: "AnotherPass2028" } })).status, 400);

// ALL old sessions (cookieA1 & cookieA2) MUST be immediately invalidated!
assert.equal((await req("/api/auth/me", { cookie: cookieA1 })).status, 401, "Old session 1 must be revoked after password reset");
assert.equal((await req("/api/auth/me", { cookie: cookieA2 })).status, 401, "Old session 2 must be revoked after password reset");

// Email #4 (security_changed) must be queued
const outboxSec = (await (await req("/api/auth/staging-outbox?email=minh.anh@example.test")).json()).emails;
assert.ok(outboxSec.some(e => e.templateKey === "security_changed"), "Email #4 (security_changed) must be queued");

// Old password fails; New password succeeds
assert.equal((await req("/api/auth/login", { method: "POST", body: { email: "minh.anh@example.test", password: "StrongPass2026" } })).status, 401);
const loginNew = await req("/api/auth/login", { method: "POST", body: { email: "minh.anh@example.test", password: "NewSecurePass2027" } });
assert.equal(loginNew.status, 200);
const cookieNew = cookieFrom(loginNew);

// 6. Forgot Email Anti-Enumeration
const feKnown = await req("/api/auth/forgot-email", { method: "POST", body: { phone: "0909 888 777" }, ip: "203.0.113.55" });
const feUnknown = await req("/api/auth/forgot-email", { method: "POST", body: { phone: "0999 000 999" }, ip: "203.0.113.56" });
assert.equal(feKnown.status, 200);
assert.equal(feUnknown.status, 200);
assert.equal((await feKnown.json()).message, (await feUnknown.json()).message, "Forgot-email must never leak account existence");

// 7. MFA Toggle & Audit Logs
const mfaRes = await req("/api/account/security", { method: "PATCH", cookie: cookieNew, body: { mfaEnabled: true } });
assert.equal(mfaRes.status, 200);
assert.equal((await mfaRes.json()).mfaEnabled, true);
const logs = (await (await req("/api/account/audit-logs", { cookie: cookieNew })).json()).logs;
const types = new Set(logs.map(l => l.eventType));
for (const expected of ["REGISTER", "VERIFY_EMAIL", "LOGIN_SUCCESS", "PROFILE_ALIAS_UPDATED", "STORE_SWITCHED", "CROSS_TENANT_SWITCH_DENIED", "UNUSUAL_LOGIN_ALERT", "PASSWORD_RESET_SUCCESS", "MFA_TOGGLED"]) {
  assert.ok(types.has(expected), `Audit log must record ${expected}`);
}

// 8. Login Rate Limiting (5 failed attempts -> 6th returns 429 RATE_LIMITED)
for (let i = 0; i < 5; i++) {
  const r = await req("/api/auth/login", {
    method: "POST",
    body: { email: "minh.anh@example.test", password: "WrongPassword999" },
    ip: "198.51.100.200",
  });
  assert.equal(r.status, 401);
}
const r6 = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh@example.test", password: "WrongPassword999" },
  ip: "198.51.100.200",
});
assert.equal(r6.status, 429, "6th consecutive failed login must return 429 RATE_LIMITED");
assert.equal((await r6.json()).code, "RATE_LIMITED");

// Verify all 6 required transactional email templates were exercised!
const allTemplates = new Set(db.prepare("SELECT DISTINCT template_key FROM auth_email_outbox").all().map(r => r.template_key));
for (const tpl of ["verify_email", "welcome", "password_reset", "security_changed", "staff_invite", "unusual_login"]) {
  assert.ok(allTemplates.has(tpl), `All 6 transactional email templates must exist in outbox: missing ${tpl}`);
}

// ============================================================================
// 9. P0.2: REAL RFC 6238 TOTP MFA (SETUP -> VERIFY -> 2-STEP LOGIN -> RECOVERY -> DISABLE)
// ============================================================================
// Reset Section 8 brute-force lockout window so User A can exercise P0.2 flows
db.prepare("DELETE FROM auth_rate_limits").run();

const mfaSetupRes = await req("/api/account/mfa/setup", { method: "POST", cookie: cookieNew, body: {} });
assert.equal(mfaSetupRes.status, 200);
const mfaSetup = await mfaSetupRes.json();
assert.ok(mfaSetup.secret && mfaSetup.secret.length >= 24, "Base32 TOTP secret must be returned");
assert.ok(mfaSetup.otpauthUri.startsWith("otpauth://totp/BestSell:"), "otpauth:// URI must be valid");
assert.equal(mfaSetup.recoveryCodes.length, 6, "6 single-use recovery codes must be generated");

// Invalid 6-digit code MUST be rejected
const badEnable = await req("/api/account/mfa/verify-enable", { method: "POST", cookie: cookieNew, body: { code: "000000" } });
assert.equal(badEnable.status, 400);

// Real RFC 6238 TOTP code activates MFA
const liveTotp1 = await generateTestTotp(mfaSetup.secret);
const goodEnable = await req("/api/account/mfa/verify-enable", { method: "POST", cookie: cookieNew, body: { code: liveTotp1 } });
assert.equal(goodEnable.status, 200);
assert.equal((await goodEnable.json()).mfaEnabled, true);

// Red-Team Bypass Prevention: PATCH /api/account/security cannot silently disable active TOTP MFA,
// and POST /api/account/mfa/setup cannot overwrite an already-active TOTP secret!
const bypassDisable = await req("/api/account/security", { method: "PATCH", cookie: cookieNew, body: { mfaEnabled: false } });
assert.equal(bypassDisable.status, 403, "PATCH /api/account/security MUST NOT bypass TOTP disable verification");
const overwriteSetup = await req("/api/account/mfa/setup", { method: "POST", cookie: cookieNew, body: {} });
assert.equal(overwriteSetup.status, 409, "POST /api/account/mfa/setup MUST NOT overwrite active TOTP secret");

// 2-Step Login Challenge: password alone returns mfaRequired=true & NO session cookie
const step1Login = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh@example.test", password: "NewSecurePass2027" },
  ip: "203.0.113.81",
});
assert.equal(step1Login.status, 200);
assert.equal(step1Login.headers.get("set-cookie"), null, "Step 1 MFA login MUST NOT issue session cookie");
const step1Data = await step1Login.json();
assert.equal(step1Data.mfaRequired, true);
assert.match(step1Data.challengeToken, /^[a-f0-9]{64}$/);

// Wrong MFA code rejected (401)
const mfaBad = await req("/api/auth/mfa-verify", {
  method: "POST",
  body: { challengeToken: step1Data.challengeToken, code: "999999" },
  ip: "203.0.113.81",
});
assert.equal(mfaBad.status, 401);

// Valid TOTP code completes login & issues HttpOnly session cookie
const liveTotp2 = await generateTestTotp(mfaSetup.secret);
const mfaGood = await req("/api/auth/mfa-verify", {
  method: "POST",
  body: { challengeToken: step1Data.challengeToken, code: liveTotp2 },
  ip: "203.0.113.81",
});
assert.equal(mfaGood.status, 200);
const cookieMfa = cookieFrom(mfaGood);
assert.ok(cookieMfa.startsWith("bs_staging_sid="));

// Replaying same challenge token MUST fail
assert.equal(
  (await req("/api/auth/mfa-verify", { method: "POST", body: { challengeToken: step1Data.challengeToken, code: liveTotp2 }, ip: "203.0.113.81" })).status,
  400
);

// 2nd Login using ONE-TIME Recovery Code succeeds, and reusing that same recovery code fails!
const step1Rec = await (await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh@example.test", password: "NewSecurePass2027" },
  ip: "203.0.113.82",
})).json();
const recCode0 = mfaSetup.recoveryCodes[0];
const mfaRecOk = await req("/api/auth/mfa-verify", {
  method: "POST",
  body: { challengeToken: step1Rec.challengeToken, code: recCode0 },
  ip: "203.0.113.82",
});
assert.equal(mfaRecOk.status, 200);
assert.equal((await mfaRecOk.json()).usedRecoveryCode, true);

const step1RecReplay = await (await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh@example.test", password: "NewSecurePass2027" },
  ip: "203.0.113.83",
})).json();
const mfaRecReplay = await req("/api/auth/mfa-verify", {
  method: "POST",
  body: { challengeToken: step1RecReplay.challengeToken, code: recCode0 },
  ip: "203.0.113.83",
});
assert.equal(mfaRecReplay.status, 401, "Used single-use recovery code MUST NOT work twice");

// Disable MFA requires BOTH current password AND valid TOTP / recovery code
assert.equal(
  (await req("/api/account/mfa/disable", { method: "POST", cookie: cookieMfa, body: { currentPassword: "WrongPassword", code: liveTotp2 } })).status,
  401
);
assert.equal(
  (await req("/api/account/mfa/disable", { method: "POST", cookie: cookieMfa, body: { currentPassword: "NewSecurePass2027", code: "000000" } })).status,
  400
);
const mfaDisableOk = await req("/api/account/mfa/disable", {
  method: "POST",
  cookie: cookieMfa,
  body: { currentPassword: "NewSecurePass2027", code: mfaSetup.recoveryCodes[1] },
});
assert.equal(mfaDisableOk.status, 200);
assert.equal((await mfaDisableOk.json()).mfaEnabled, false);

// ============================================================================
// 10. P0.2: SECURE 2-STEP EMAIL CHANGE + OLD-EMAIL ALERT + FULL SESSION REVOCATION
// ============================================================================
// Wrong password rejected (401); duplicate existing email rejected (409)
assert.equal(
  (await req("/api/account/request-email-change", { method: "POST", cookie: cookieMfa, body: { newEmail: "minh.anh.new@example.test", currentPassword: "WrongPassword" } })).status,
  401
);
assert.equal(
  (await req("/api/account/request-email-change", { method: "POST", cookie: cookieMfa, body: { newEmail: "minh.anh.2@example.test", currentPassword: "NewSecurePass2027" } })).status,
  409
);

const chgReq = await req("/api/account/request-email-change", {
  method: "POST",
  cookie: cookieMfa,
  body: { newEmail: "minh.anh.new@example.test", currentPassword: "NewSecurePass2027" },
});
assert.equal(chgReq.status, 200);

// Verify email queued to NEW email AND security alert queued to OLD email
const outboxNewEmail = (await (await req("/api/auth/staging-outbox?email=minh.anh.new@example.test")).json()).emails;
const emailChgLinkMail = outboxNewEmail.find(e => e.templateKey === "verify_email" && e.actionUrl && e.actionUrl.includes("/confirm-email-change"));
assert.ok(emailChgLinkMail, "Confirmation link must be sent to NEW email");
const outboxOldAlert = (await (await req("/api/auth/staging-outbox?email=minh.anh@example.test")).json()).emails;
assert.ok(outboxOldAlert.some(e => e.templateKey === "security_changed" && e.textBody.includes("minh.anh.new@example.test")), "Security alert must be sent to OLD email");

const chgToken = tokenFromUrl(emailChgLinkMail.actionUrl);
const chgConfirm = await req("/api/auth/confirm-email-change", { method: "POST", body: { token: chgToken } });
assert.equal(chgConfirm.status, 200);
// Replay MUST fail
assert.equal((await req("/api/auth/confirm-email-change", { method: "POST", body: { token: chgToken } })).status, 400);

// ALL previous sessions MUST be immediately revoked upon Login ID change!
assert.equal((await req("/api/auth/me", { cookie: cookieMfa })).status, 401, "Existing session MUST be revoked after email change");
// Old email login fails; New email login succeeds with SAME immutable user_id!
assert.equal((await req("/api/auth/login", { method: "POST", body: { email: "minh.anh@example.test", password: "NewSecurePass2027" }, ip: "203.0.113.91" })).status, 401);
const loginRenamed = await req("/api/auth/login", { method: "POST", body: { email: "minh.anh.new@example.test", password: "NewSecurePass2027" }, ip: "203.0.113.92" });
assert.equal(loginRenamed.status, 200);
assert.equal((await loginRenamed.json()).user.id, userAId, "Immutable User ID must survive email change");

// ============================================================================
// 11. INDEPENDENT RED-TEAM SECURITY AUDIT CHECKS
// ============================================================================
// 11a. Staging outbox MUST be completely blocked when ALLOW_STAGING_EMAIL_OUTBOX="0" (production mode)
const outboxBlocked = await req("/api/auth/staging-outbox", { envOverride: { ALLOW_STAGING_EMAIL_OUTBOX: "0" } });
assert.equal(outboxBlocked.status, 403);
assert.equal((await outboxBlocked.json()).code, "OUTBOX_DISABLED");

// 11b. Cross-site CSRF protection on /api/auth/logout and /api/account/request-email-change
const csrfLogout = await req("/api/auth/logout", {
  method: "POST",
  cookie: cookieFrom(loginRenamed),
  extraHeaders: { Origin: "https://evil.attacker.test", "Sec-Fetch-Site": "cross-site" },
});
assert.equal(csrfLogout.status, 403, "Cross-site logout CSRF must be rejected");

const csrfEmailChg = await req("/api/account/request-email-change", {
  method: "POST",
  cookie: cookieFrom(loginRenamed),
  body: { newEmail: "hijack@evil.test", currentPassword: "NewSecurePass2027" },
  extraHeaders: { Origin: "https://evil.attacker.test", "Sec-Fetch-Site": "cross-site" },
});
assert.equal(csrfEmailChg.status, 403, "Cross-site email-change CSRF must be rejected");

// 11c. Stolen staff invite token redeemed while logged in as unrelated user NEVER escalates attacker's account
const invVictimRes = await req("/api/account/invites", {
  method: "POST",
  cookie: ownerCookie,
  body: { email: "victim.staff@example.test", role: "store_manager" },
});
assert.equal(invVictimRes.status, 201);
const victimMail = (await (await req("/api/auth/staging-outbox?email=victim.staff@example.test")).json()).emails.find(e => e.templateKey === "staff_invite");
const victimTok = tokenFromUrl(victimMail.actionUrl);

// Verify & log in as User B (attacker)
const outboxB = (await (await req("/api/auth/staging-outbox?email=minh.anh.2@example.test")).json()).emails;
await req("/api/auth/verify-email", { method: "POST", body: { token: tokenFromUrl(outboxB.find(e => e.templateKey === "verify_email").actionUrl) } });
const attackerLogin = await req("/api/auth/login", { method: "POST", body: { email: "minh.anh.2@example.test", password: "StrongPass2026" }, ip: "203.0.113.99" });
const attackerCookie = cookieFrom(attackerLogin);

// Even if attacker posts victim's invite token with attacker's cookie, membership binds ONLY to victim.staff@example.test!
const hijackAttempt = await req("/api/auth/accept-invite", {
  method: "POST",
  cookie: attackerCookie,
  body: { token: victimTok, password: "VictimNewPass2026", alias: "Victim Staff" },
});
assert.equal(hijackAttempt.status, 200);
assert.equal((await hijackAttempt.json()).email, "victim.staff@example.test");
const attackerSwitch = await req("/api/auth/switch-store", { method: "POST", cookie: attackerCookie, body: { storeId: "mocvi-farm" } });
assert.equal(attackerSwitch.status, 403, "Attacker redeeming another email's invite MUST NEVER gain membership to mocvi-farm");

// ============================================================================
// 12. PLATFORM ADMIN CONSOLE RBAC, LIVE GOVERNANCE & PRODUCTION OUTBOX REDACTION
// ============================================================================
// Unauthenticated -> 401; Regular tenant_owner -> 403 FORBIDDEN_PLATFORM_ADMIN
assert.equal((await req("/api/platform/overview")).status, 401);
const ownerDenied = await req("/api/platform/overview", { cookie: ownerCookie });
assert.equal(ownerDenied.status, 403);
assert.equal((await ownerDenied.json()).code, "FORBIDDEN_PLATFORM_ADMIN");

// Platform Admin login succeeds
const platLogin = await req("/api/auth/login", {
  method: "POST",
  body: { email: "admin@bestsell.local", password: env.BESTSELL_PLATFORM_ADMIN_PASSWORD },
  ip: "203.0.113.250",
});
assert.equal(platLogin.status, 200);
const platCookie = cookieFrom(platLogin);
assert.equal((await platLogin.json()).user.role, "platform_admin");

// Overview, Users (zero secret leakage), Tenants, Audit Logs
const platOv = await (await req("/api/platform/overview", { cookie: platCookie })).json();
assert.ok(platOv.overview.totalUsers >= 4 && platOv.overview.totalStores >= 2);

const platUsers = await (await req("/api/platform/users", { cookie: platCookie })).json();
assert.ok(platUsers.count >= 4);
const rawUsersStr = JSON.stringify(platUsers.users);
assert.ok(!rawUsersStr.includes("pbkdf2_sha256") && !rawUsersStr.includes("mfa_secret"), "Platform users endpoint must NEVER expose password hashes or MFA secrets");

const platTenants = await (await req("/api/platform/tenants", { cookie: platCookie })).json();
assert.ok(platTenants.tenants.some(t => t.storeId === "mocvi-farm"));

const platAudit = await (await req("/api/platform/audit-logs?event=PLATFORM_ACCESS_DENIED", { cookie: platCookie })).json();
assert.ok(platAudit.logs.length >= 1, "Unauthorized tenant_owner platform access attempt must be audited");

// Production mode email outbox redaction check
const prodEmails = await (await req("/api/platform/email-outbox", { cookie: platCookie, envOverride: { ALLOW_STAGING_EMAIL_OUTBOX: "0" } })).json();
assert.equal(prodEmails.stagingOutboxEnabled, false);
assert.ok(prodEmails.emails.every(m => m.actionUrl === null), "In production mode, Platform Admin outbox must redact all actionUrl tokens");

// Self-suspend blocked (400)
const selfSuspend = await req("/api/platform/users/usr-platform-admin/status", {
  method: "PATCH",
  cookie: platCookie,
  body: { status: "suspended" },
});
assert.equal(selfSuspend.status, 400);

// Suspend User A -> revokes active session immediately & blocks login -> Reactivate restores login
const renamedCookie = cookieFrom(loginRenamed);
const suspRes = await req(`/api/platform/users/${userAId}/status`, {
  method: "PATCH",
  cookie: platCookie,
  body: { status: "suspended" },
});
assert.equal(suspRes.status, 200);
assert.equal((await req("/api/auth/me", { cookie: renamedCookie })).status, 401, "Suspended user session must be revoked immediately");
const blockedLogin = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh.new@example.test", password: "NewSecurePass2027" },
  ip: "203.0.113.251",
});
assert.equal(blockedLogin.status, 403);
assert.equal((await blockedLogin.json()).code, "ACCOUNT_SUSPENDED");

// Reactivate User A -> login succeeds -> force revoke sessions works
assert.equal((await req(`/api/platform/users/${userAId}/status`, { method: "PATCH", cookie: platCookie, body: { status: "active" } })).status, 200);
const restoredLogin = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh.new@example.test", password: "NewSecurePass2027" },
  ip: "203.0.113.252",
});
assert.equal(restoredLogin.status, 200);
const restoredCookie = cookieFrom(restoredLogin);
assert.equal((await req(`/api/platform/users/${userAId}/revoke-sessions`, { method: "POST", cookie: platCookie, body: {} })).status, 200);
assert.equal((await req("/api/auth/me", { cookie: restoredCookie })).status, 401, "Force-revoked session must be immediately invalidated");

// ============================================================================
// 13. LIVE STORE STAFF MANAGEMENT (/api/account/store-members) & RBAC REVOCATION
// ============================================================================
// Re-login User A and switch active store to mocvi-farm
const loginAStaff = await req("/api/auth/login", {
  method: "POST",
  body: { email: "minh.anh.new@example.test", password: "NewSecurePass2027" },
  ip: "203.0.113.253",
});
const cookieAStaff = cookieFrom(loginAStaff);
assert.equal((await req("/api/auth/switch-store", { method: "POST", cookie: cookieAStaff, body: { storeId: "mocvi-farm" } })).status, 200);

// Sales agent CANNOT edit other store members (403)
assert.equal(
  (await req("/api/account/store-members/usr-mocvi-owner", { method: "PATCH", cookie: cookieAStaff, body: { role: "content_editor" } })).status,
  403
);

// Owner lists store members of mocvi-farm
const membersRes = await req("/api/account/store-members", { cookie: ownerCookie });
assert.equal(membersRes.status, 200);
const membersData = await membersRes.json();
assert.equal(membersData.canManage, true);
assert.ok(membersData.members.some(m => m.userId === userAId), "Owner must see User A in mocvi-farm members");

// Self-modification blocked (400)
assert.equal(
  (await req("/api/account/store-members/usr-mocvi-owner", { method: "PATCH", cookie: ownerCookie, body: { role: "sales_agent" } })).status,
  400
);

// Owner updates User A role to content_editor -> live session immediately updates
const patchRole = await req(`/api/account/store-members/${userAId}`, {
  method: "PATCH",
  cookie: ownerCookie,
  body: { role: "content_editor" },
});
assert.equal(patchRole.status, 200);
const meAfterRole = await (await req("/api/auth/me", { cookie: cookieAStaff })).json();
assert.equal(meAfterRole.user.role, "content_editor", "Active session role must update immediately upon role change");

// Owner removes User A from mocvi-farm -> mocvi-farm session immediately revoked (401)
const delMember = await req(`/api/account/store-members/${userAId}`, { method: "DELETE", cookie: ownerCookie });
assert.equal(delMember.status, 200);
assert.equal((await req("/api/auth/me", { cookie: cookieAStaff })).status, 401, "Removed staff member's store session must be immediately revoked");

// ============================================================================
// 14. PREMIUM VERTICAL ENTITLEMENTS (1-SITE BASIC RESTRICTED VS PRO/AGENCY UNLOCK)
// ============================================================================
// User B (self-registered new tenant) defaults strictly to basic_1site (max 1 project, max 6 pricing rows, advanced features locked)
const entBRes = await req("/api/account/entitlements", { cookie: attackerCookie });
assert.equal(entBRes.status, 200);
const entB = await entBRes.json();
assert.equal(entB.entitlements.planTier, "basic_1site");
assert.equal(entB.entitlements.maxPremiumProjects, 1);
assert.equal(entB.entitlements.features.customDomain, false);

// 1st RE Project succeeds (201)
const p1Res = await req("/api/re-projects", {
  method: "POST",
  cookie: attackerCookie,
  body: { project: { slug: "du-an-co-ban-1", projectName: "Dự án Cơ bản 1", pricing: [{ id: "u1" }, { id: "u2" }] } },
});
assert.equal(p1Res.status, 201);
const p1 = await p1Res.json();

// 2nd RE Project MUST be blocked (403 PLAN_LIMIT_REACHED)
const p2Blocked = await req("/api/re-projects", {
  method: "POST",
  cookie: attackerCookie,
  body: { project: { slug: "du-an-co-ban-2", projectName: "Dự án Cơ bản 2" } },
});
assert.equal(p2Blocked.status, 403);
assert.equal((await p2Blocked.json()).code, "PLAN_LIMIT_REACHED");

// > 6 pricing rows blocked (403)
const tooManyRows = await req(`/api/re-projects/${p1.projectId}/draft`, {
  method: "PUT",
  cookie: attackerCookie,
  body: { project: { slug: "du-an-co-ban-1", projectName: "Dự án Cơ bản 1", pricing: [1, 2, 3, 4, 5, 6, 7].map(i => ({ id: "u" + i })) } },
});
assert.equal(tooManyRows.status, 403);
assert.equal((await tooManyRows.json()).feature, "max_pricing_rows");

// EN locale blocked (403), Ads Pixel blocked (403), Custom Domain blocked (403), Round-Robin blocked (403)
assert.equal((await req(`/api/re-projects/${p1.projectId}/draft`, { method: "PUT", cookie: attackerCookie, body: { project: { slug: "du-an-co-ban-1", projectName: "P1", locale: "en" } } })).status, 403);
assert.equal((await req(`/api/re-projects/${p1.projectId}/draft`, { method: "PUT", cookie: attackerCookie, body: { project: { slug: "du-an-co-ban-1", projectName: "P1", tracking: { fbPixelId: "123456789012" } } } })).status, 403);
assert.equal((await req(`/api/re-projects/${p1.projectId}/domains`, { method: "POST", cookie: attackerCookie, body: { domain: "my-basic-project.vn" } })).status, 403);
assert.equal((await req("/api/deals/routing", { method: "PATCH", cookie: attackerCookie, body: { mode: "round_robin", slaMinutes: 15 } })).status, 403);

// Tenant Owner CANNOT self-upgrade via Platform Admin API (403)
assert.equal(
  (await req(`/api/platform/tenants/${entB.storeId}/entitlements`, { method: "PATCH", cookie: attackerCookie, body: { planTier: "pro_agency", applyPreset: true } })).status,
  403
);

// Platform Admin upgrades tenant to pro_agency -> 2nd project, Custom Domain, EN locale, and Round-Robin ALL unlock!
const upgradeRes = await req(`/api/platform/tenants/${entB.storeId}/entitlements`, {
  method: "PATCH",
  cookie: platCookie,
  body: { planTier: "pro_agency", applyPreset: true },
});
assert.equal(upgradeRes.status, 200);
assert.equal((await upgradeRes.json()).entitlements.maxPremiumProjects, 25);

assert.equal((await req("/api/re-projects", { method: "POST", cookie: attackerCookie, body: { project: { slug: "du-an-co-ban-2", projectName: "Dự án Pro 2" } } })).status, 201);
assert.equal((await req(`/api/re-projects/${p1.projectId}/domains`, { method: "POST", cookie: attackerCookie, body: { domain: "my-pro-project.vn" } })).status, 201);
assert.equal((await req(`/api/re-projects/${p1.projectId}/draft`, { method: "PUT", cookie: attackerCookie, body: { project: { slug: "du-an-co-ban-1", projectName: "P1 EN", locale: "en" } } })).status, 200);
assert.equal((await req("/api/deals/routing", { method: "PATCH", cookie: attackerCookie, body: { mode: "round_robin", slaMinutes: 15 } })).status, 200);

// =========================================================================
// 16. GROWTH PACK: 6 PHOTO PACKS + PURE-JS QR ENCODER + ?ref= SALE ATTRIBUTION + PREFLIGHT & SEO SPLIT
// =========================================================================

// 16A. Verify all 6 Photo Packs & every image asset path exists on disk
{
  const storeSandbox = { window: {}, localStorage: { getItem: () => null, setItem: () => {} } };
  vm.runInNewContext(readFileSync(join(ROOT, "saas-ui/js/re-master-store.js"), "utf8"), storeSandbox);
  const RMS = storeSandbox.window.ReMasterStore;
  assert.ok(Array.isArray(RMS.PHOTO_PACKS) && RMS.PHOTO_PACKS.length === 6, "Must have 6 curated Photo Packs");
  for (const pack of RMS.PHOTO_PACKS) {
    const allUrls = [
      pack.hero,
      pack.location,
      pack.ogImage,
      ...(pack.layouts || []),
      ...(pack.gallery || []).map(g => g.url),
      ...(pack.news || []),
      ...(pack.legal || []),
    ].filter(Boolean);
    assert.ok(allUrls.length >= 10, `Pack ${pack.key} should contain >=10 cohesive slot assets`);
    for (const rel of allUrls) {
      assert.ok(existsSync(join(ROOT, "saas-ui", rel)), `Missing pack image asset on disk: saas-ui/${rel}`);
    }
  }
  const sampleProj = RMS.buildDraftPreset({ presetKey: "condo", projectName: "Test Pack Proj" });
  const applied = RMS.applyPhotoPack(sampleProj, "resort-ocean", { applyTheme: true });
  assert.equal(applied.key, "resort-ocean");
  assert.equal(sampleProj.hero.coverImage, applied.hero);
  assert.equal(sampleProj.themeKey, "ocean-teal");
}

// 16B. Verify Pure-JS ISO/IEC 18004 QR Code Generator (short & long ?ref= URLs)
{
  const qrSandbox = { globalThis: {}, TextEncoder };
  qrSandbox.globalThis = qrSandbox;
  vm.runInNewContext(readFileSync(join(ROOT, "saas-ui/js/poster-qr-kit.js"), "utf8"), qrSandbox);
  const { generateQrMatrix } = qrSandbox.BestSellQrEncoder;
  for (const sampleUrl of [
    "https://bestsell.vn",
    "http://127.0.0.1:8103/the-solaris-tower?ref=sale.realty",
    "https://solaris.bestsell.vn/the-solaris-tower?ref=tran-gia-bao&utm_source=zalo&utm_campaign=mo-ban-dot-1",
  ]) {
    const qr = generateQrMatrix(sampleUrl);
    assert.ok(qr.version >= 1 && qr.version <= 10, `Valid QR version for ${sampleUrl}`);
    assert.equal(qr.size, qr.version * 4 + 17);
    assert.equal(qr.matrix.length, qr.size);
    // Verify all 3 finder pattern centers (3,3), (3, size-4), (size-4, 3) are dark
    assert.equal(qr.matrix[3][3], 1);
    assert.equal(qr.matrix[3][qr.size - 4], 1);
    assert.equal(qr.matrix[qr.size - 4][3], 1);
    // Verify timing line alternates at row 6
    assert.equal(qr.matrix[6][8], 1);
    assert.equal(qr.matrix[6][9], 0);
  }
}

// 16C. Per-Sale Referral Links (?ref=) lookup + direct CRM Deal assignment
// Publish p1 first on upgraded pro_agency tenant entB.storeId
const pubP1Res = await req(`/api/re-projects/${p1.projectId}/publish`, { method: "POST", cookie: attackerCookie });
assert.equal(pubP1Res.status, 200);
const teamForEntB = await (await req("/api/re-team", { cookie: attackerCookie })).json();
assert.ok(teamForEntB.members.length >= 1 && teamForEntB.members[0].refCode, "Team members expose canonical refCode");
const refOwner = teamForEntB.members[0];

const publicRefRes = await req(`/api/public/re-projects/${entB.storeId}/${p1.projectId}?ref=${encodeURIComponent(refOwner.refCode)}`);
assert.equal(publicRefRes.status, 200);
const publicRefData = await publicRefRes.json();
assert.equal(publicRefData.referralAgent?.id, refOwner.id);
assert.equal(publicRefData.referralAgent?.refCode, refOwner.refCode);
assert.equal(publicRefData.referralAgent?.email, undefined, "Public referral response must NEVER leak private email");

const refLeadRes = await req(`/api/public/re-projects/${entB.storeId}/${p1.projectId}/leads`, {
  method: "POST",
  body: {
    name: "Khách từ QR Sale",
    phone: "0909888777",
    interest: "Căn hộ 2PN",
    source: "Poster QR",
    ref: refOwner.refCode,
  },
});
assert.equal(refLeadRes.status, 201);
const refLeadData = await refLeadRes.json();
assert.equal(refLeadData.assignedUserId, refOwner.id, "Lead with ?ref= must be assigned directly to that exact Sale");
const assignedDealRow = db.prepare("SELECT assigned_user_id FROM deals WHERE id = ?").get(refLeadData.id);
assert.equal(assignedDealRow?.assigned_user_id, refOwner.id);
const leadSourceRow = db.prepare("SELECT source FROM re_leads WHERE id = ?").get(refLeadData.id);
assert.ok(String(leadSourceRow?.source || "").includes(`ref=${refOwner.refCode}`));

// 16D. Pre-Flight Go-Live Security & SEO Check + ALLOW_PUBLIC_SEO_INDEX header split
assert.equal((await req("/api/platform/preflight", { cookie: attackerCookie })).status, 403);
const preflightRes = await req("/api/platform/preflight", { cookie: platCookie });
assert.equal(preflightRes.status, 200);
const preflightData = await preflightRes.json();
assert.equal(preflightData.ok, true);
assert.equal(preflightData.checks.length, 8);
assert.equal(preflightData.checks.find(c => c.id === "db_migrations")?.status, "pass");
assert.equal(preflightData.checks.find(c => c.id === "csp_header_policy")?.status, "warn", "CSP preflight check must warn when CSP_MODE is off");
// Case 1: Admin chưa bật MFA -> warn
assert.equal(preflightData.checks.find(c => c.id === "admin_totp_mfa")?.status, "warn", "Admin MFA check must warn before platform_admin enables TOTP");

// Case 2: Admin bật MFA và có mfa_secret -> pass (không lộ secret trong phản hồi)
db.prepare("UPDATE users SET mfa_enabled = 1, mfa_secret = 'JBSWY3DPEHPK3PXP' WHERE platform_role = 'platform_admin' AND status = 'active'").run();
const preflightAfterMfa = await (await req("/api/platform/preflight", { cookie: platCookie })).json();
assert.equal(preflightAfterMfa.checks.find(c => c.id === "admin_totp_mfa")?.status, "pass", "Admin MFA preflight check must pass when mfa_enabled=1 and mfa_secret IS NOT NULL");
assert.ok(!JSON.stringify(preflightAfterMfa).includes("JBSWY3DPEHPK3PXP"), "Preflight must NEVER expose mfa_secret");

// Case 3: Admin bật MFA nhưng không có mfa_secret -> không được pass (phải là warn)
db.prepare("UPDATE users SET mfa_enabled = 1, mfa_secret = NULL WHERE platform_role = 'platform_admin' AND status = 'active'").run();
const preflightNoSecret = await (await req("/api/platform/preflight", { cookie: platCookie })).json();
assert.notEqual(preflightNoSecret.checks.find(c => c.id === "admin_totp_mfa")?.status, "pass", "Admin with mfa_enabled=1 but NULL mfa_secret must NOT pass");
assert.equal(preflightNoSecret.checks.find(c => c.id === "admin_totp_mfa")?.status, "warn");
db.prepare("UPDATE users SET mfa_enabled = 0, mfa_secret = NULL WHERE platform_role = 'platform_admin'").run();

// Case 4: Truy vấn SQL MFA bị lỗi -> phải báo fail với mã lỗi kỹ thuật, không nuốt lỗi, không lộ thông tin nhạy cảm
const failingMfaDb = {
  prepare(sql) {
    if (sql.includes("platform_role = 'platform_admin'") && sql.includes("mfa_enabled")) {
      return {
        bind() {
          return {
            first: async () => {
              throw new Error("SQLITE_ERROR: simulated failure mfa_secret=LEAK_GUARD_SECRET");
            },
          };
        },
      };
    }
    return env.DB.prepare(sql);
  },
};
const preflightSqlFail = await (await req("/api/platform/preflight", { cookie: platCookie, envOverride: { DB: failingMfaDb } })).json();
const mfaFailCheck = preflightSqlFail.checks.find(c => c.id === "admin_totp_mfa");
assert.equal(mfaFailCheck?.status, "fail", "SQL failure in admin MFA preflight must report fail, never warn/pass");
assert.equal(mfaFailCheck?.errorCode, "PREFLIGHT_ADMIN_MFA_QUERY_FAILED");
assert.equal(preflightSqlFail.summary.readyForGoLive, false);
assert.ok(preflightSqlFail.summary.fail >= 1);
const failPayloadStr = JSON.stringify(preflightSqlFail);
assert.ok(!failPayloadStr.includes("LEAK_GUARD_SECRET") && !failPayloadStr.includes("SQLITE_ERROR"), "Preflight error response must not leak raw SQL error or secrets");

// Verify ALLOW_PUBLIC_SEO_INDEX="1" strips X-Robots-Tag ONLY on public pages, NOT on /api/*
const seoEnv = {
  ...env,
  ALLOW_PUBLIC_SEO_INDEX: "1",
  ASSETS: {
    async fetch() {
      return new Response("<!doctype html><html><head></head><body><h1>Project</h1></body></html>", {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    },
  },
};
const pubHtmlStaging = await worker.fetch(new Request("https://staging.bestsell.local/du-an-co-ban-1"), { ...seoEnv, ALLOW_PUBLIC_SEO_INDEX: "0" });
assert.equal(pubHtmlStaging.headers.get("X-Robots-Tag"), "noindex, nofollow");
const pubHtmlProd = await worker.fetch(new Request("https://bestsell.vn/du-an-co-ban-1"), seoEnv);
assert.equal(pubHtmlProd.status, 200);
assert.equal(pubHtmlProd.headers.get("X-Robots-Tag"), null, "Public page must allow Google indexing when ALLOW_PUBLIC_SEO_INDEX=1");
const apiRespProd = await worker.fetch(new Request("https://bestsell.vn/api/auth/me"), seoEnv);
assert.equal(apiRespProd.headers.get("X-Robots-Tag"), "noindex, nofollow", "API endpoints must ALWAYS keep noindex, nofollow");

// 17. AUDIT V1 REMEDIATION: P1-1 SESSION TOKEN SHA-256 HASHING + ORPHAN CLEANUP
{
  const rawPlatToken = platCookie.split("=")[1];
  const expectedHash = createHash("sha256").update(rawPlatToken).digest("hex");
  assert.notEqual(rawPlatToken, expectedHash);

  // DB MUST store SHA-256 hash, NEVER raw cookie token!
  const rawHit = db.prepare("SELECT token FROM staging_sessions WHERE token = ?").get(rawPlatToken);
  assert.equal(rawHit, undefined, "P1-1: staging_sessions MUST NEVER store raw session tokens");
  const hashHit = db.prepare("SELECT token FROM staging_sessions WHERE token = ?").get(expectedHash);
  assert.ok(hashHit, "P1-1: staging_sessions must store SHA-256 hash of session token");
  const metaHashHit = db.prepare("SELECT token FROM auth_session_meta WHERE token = ?").get(expectedHash);
  assert.ok(metaHashHit, "P1-1: auth_session_meta must store SHA-256 hash of session token");

  // Replaying stolen DB hash directly in Cookie MUST be rejected with 401!
  const replayRes = await req("/api/auth/me", { cookie: `bs_staging_sid=${expectedHash}` });
  assert.equal(replayRes.status, 401, "P1-1: Stolen DB token hash MUST NOT authenticate when sent as cookie");

  // Missing auth_session_meta row must NEVER leak prefix of token in /api/account/sessions
  db.prepare("DELETE FROM auth_session_meta WHERE token = ?").run(expectedHash);
  const sessListRes = await (await req("/api/account/sessions", { cookie: platCookie })).json();
  assert.equal(sessListRes.ok, true);
  assert.ok(sessListRes.sessions.some(s => s.sessionId === "legacy-session"), "P1-1: Missing meta must return safe fallback");
  assert.ok(!JSON.stringify(sessListRes).includes(rawPlatToken.slice(0, 8)) && !JSON.stringify(sessListRes).includes(expectedHash.slice(0, 8)),
    "P1-1: /api/account/sessions must NEVER expose raw or hashed token prefix");

  // Expired session cleanup MUST remove BOTH staging_sessions and auth_session_meta rows (zero orphans)
  const freshLogin = await req("/api/auth/login", { method: "POST", body: { email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD } });
  const freshCookie = freshLogin.headers.get("Set-Cookie").split(";")[0];
  const freshHash = createHash("sha256").update(freshCookie.split("=")[1]).digest("hex");
  assert.ok(db.prepare("SELECT 1 FROM auth_session_meta WHERE token = ?").get(freshHash));
  db.prepare("UPDATE staging_sessions SET expires_at = '2020-01-01T00:00:00.000Z' WHERE token = ?").run(freshHash);
  assert.equal((await req("/api/auth/me", { cookie: freshCookie })).status, 401);
  assert.equal(db.prepare("SELECT 1 FROM staging_sessions WHERE token = ?").get(freshHash), undefined);
  assert.equal(db.prepare("SELECT 1 FROM auth_session_meta WHERE token = ?").get(freshHash), undefined, "P1-1: Expired session cleanup must delete auth_session_meta too");
}

// 18. AUDIT V1 REMEDIATION: P2-4 ORDER-01 (CSPRNG ORDER CODES, >9999 OVERFLOW & 10-WAY CONCURRENCY)
{
  const ymd = (() => { const d = new Date(); return `${d.getUTCFullYear()}${String(d.getUTCMonth()+1).padStart(2,"0")}${String(d.getUTCDate()).padStart(2,"0")}`; })();
  const prefix = `MV-${ymd}-`;
  for (const num of ["9999", "10000", "10001", "10002", "10003"]) {
    db.prepare(
      "INSERT INTO staging_orders (order_code, store_id, store_name, status, payment_method, subtotal_vnd, shipping_fee_vnd, total_vnd, total_qty, fulfillment_method, pickup_point_id, pickup_point_label, delivery_address, items_json, customer_name, customer_phone, customer_note, created_at, is_test_order) VALUES (?, 'mocvi-farm', 'Mộc Vị', 'NEW_TEST_ORDER', 'COD_MOCK', 95000, 0, 95000, 1, 'PICKUP', 'p1', 'P1', '', '[]', 'A', '0900', '', ?, 1)"
    ).run(prefix + num, new Date().toISOString());
  }
  const over9999 = await req("/api/public/stores/mocvi-farm/orders", {
    method: "POST",
    body: { items: [{ sku: "MV-GT-250", qty: 1 }], fulfillmentMethod: "DELIVERY", deliveryAddress: "123 Lê Lợi, Q1, TP.HCM" },
  });
  assert.equal(over9999.status, 201, "ORDER-01: Must never break past order #9999/day");

  const concurrent = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      req("/api/public/stores/mocvi-farm/orders", {
        method: "POST",
        body: { items: [{ sku: "MV-GT-250", qty: 1 }], fulfillmentMethod: "DELIVERY", deliveryAddress: `Addr ${i}, Q1, TP.HCM`, customerName: `Buyer ${i}` },
      })
    )
  );
  const codes = new Set();
  for (const r of concurrent) {
    assert.equal(r.status, 201, "ORDER-01: All 10 concurrent order requests must succeed with 201");
    const j = await r.json();
    assert.match(j.order.orderCode, new RegExp(`^MV-${ymd}-[0-9A-F]{8}$`));
    codes.add(j.order.orderCode);
  }
  assert.equal(codes.size, 10, "ORDER-01: All 10 concurrent order codes must be unique");
}

// 19. AUDIT V1 REMEDIATION: P2-5 CSP REPORT-ONLY / ENFORCE & PREFLIGHT CHECK
{
  const cspAssets = {
    async fetch() {
      return new Response("<!doctype html><html><body>ok</body></html>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
    },
  };
  // Default CSP_MODE=off -> no CSP header
  const offResp = await worker.fetch(new Request("https://bestsell.vn/saas-ui/platform-admin.html"), { ...env, ASSETS: cspAssets });
  assert.equal(offResp.headers.get("Content-Security-Policy"), null);
  assert.equal(offResp.headers.get("Content-Security-Policy-Report-Only"), null);

  // CSP_MODE=report-only -> distinct Report-Only policies per profile, zero unsafe-eval
  const roEnv = { ...env, CSP_MODE: "report-only", ASSETS: cspAssets };
  const roAdmin = await worker.fetch(new Request("https://bestsell.vn/saas-ui/platform-admin.html"), roEnv);
  const roAdminCsp = roAdmin.headers.get("Content-Security-Policy-Report-Only") || "";
  assert.ok(roAdminCsp.includes("frame-ancestors 'none'") && roAdminCsp.includes("script-src 'self'") && !roAdminCsp.includes("unsafe-eval"));
  assert.equal(roAdmin.headers.get("Content-Security-Policy"), null);

  const roGlp = await worker.fetch(new Request("https://bestsell.vn/saas-ui/demos/glp/lp01-vietnam-commerce.html"), roEnv);
  const roGlpCsp = roGlp.headers.get("Content-Security-Policy-Report-Only") || "";
  assert.ok(roGlpCsp.includes("style-src-elem 'self'") && !roGlpCsp.includes("unsafe-eval"));

  const roApi = await worker.fetch(new Request("https://bestsell.vn/api/auth/me"), roEnv);
  assert.ok((roApi.headers.get("Content-Security-Policy-Report-Only") || "").includes("default-src 'none'"));

  const roPreflight = await (await req("/api/platform/preflight", { cookie: platCookie, envOverride: { CSP_MODE: "report-only" } })).json();
  assert.equal(roPreflight.checks.find(c => c.id === "csp_header_policy")?.status, "warn");

  // CSP_MODE=enforce -> enforces header & Preflight reports pass
  const enfAdmin = await worker.fetch(new Request("https://bestsell.vn/saas-ui/platform-admin.html"), { ...env, CSP_MODE: "enforce", ASSETS: cspAssets });
  assert.ok((enfAdmin.headers.get("Content-Security-Policy") || "").includes("frame-ancestors 'none'"));
  const enfPreflight = await (await req("/api/platform/preflight", { cookie: platCookie, envOverride: { CSP_MODE: "enforce" } })).json();
  assert.equal(enfPreflight.checks.find(c => c.id === "csp_header_policy")?.status, "pass");
}

// 20. AUD-002 REGRESSION SUITE: LIVE ACCOUNT STATUS & LIVE TENANT MEMBERSHIP ENFORCEMENT
{
  const loginFresh = async (email, password) => {
    const r = await req("/api/auth/login", { method: "POST", body: { email, password } });
    assert.equal(r.status, 200, `Login failed for ${email}`);
    return r.headers.get("Set-Cookie").split(";")[0];
  };

  const liveOwnerCk = await loginFresh("owner.mocvi@staging.local", env.BESTSELL_OWNER_MOCVI_PASSWORD);
  const liveAdminCk = await loginFresh("admin@bestsell.local", env.BESTSELL_PLATFORM_ADMIN_PASSWORD);

  // 20A. Active account + active membership -> full authorized access
  assert.equal((await req("/api/orders", { cookie: liveOwnerCk })).status, 200);
  assert.equal((await req("/api/re-projects", { cookie: liveOwnerCk })).status, 200);
  assert.equal((await req("/api/deals", { cookie: liveOwnerCk })).status, 200);
  assert.equal((await req("/api/glp/pages", { cookie: liveOwnerCk })).status, 200);
  assert.equal((await req("/api/platform/overview", { cookie: liveAdminCk })).status, 200);

  // 20B. Platform Admin suspended while session still valid in DB -> MUST be denied (401)
  db.prepare("UPDATE users SET status = 'suspended' WHERE email = 'admin@bestsell.local'").run();
  assert.equal((await req("/api/platform/overview", { cookie: liveAdminCk })).status, 401, "AUD-002: Suspended platform_admin must be blocked immediately");
  assert.equal((await req("/api/platform/preflight", { cookie: liveAdminCk })).status, 401, "AUD-002: Suspended platform_admin must be blocked on preflight");
  // Restore active, then demote platform_role -> 'user' while session still has role='platform_admin' -> MUST be 403!
  db.prepare("UPDATE users SET status = 'active', platform_role = 'user' WHERE email = 'admin@bestsell.local'").run();
  assert.equal((await req("/api/platform/overview", { cookie: liveAdminCk })).status, 403, "AUD-002: Demoted platform_admin must be blocked despite stale session role");
  db.prepare("UPDATE users SET platform_role = 'platform_admin' WHERE email = 'admin@bestsell.local'").run();
  assert.equal((await req("/api/platform/overview", { cookie: liveAdminCk })).status, 200);

  // 20C. Membership revoked while session still valid -> MUST be blocked (403 MEMBERSHIP_INACTIVE) across ALL store APIs!
  const ownerRow = db.prepare("SELECT id FROM users WHERE email = 'owner.mocvi@staging.local'").get();
  db.prepare("UPDATE store_memberships SET status = 'revoked' WHERE user_id = ? AND store_id = 'mocvi-farm'").run(ownerRow.id);
  for (const ep of ["/api/orders", "/api/re-projects", "/api/deals", "/api/media", "/api/glp/pages", "/api/account/store-members", "/api/account/entitlements"]) {
    const r = await req(ep, { cookie: liveOwnerCk });
    assert.equal(r.status, 403, `AUD-002: Revoked membership must be blocked with 403 on ${ep}`);
    assert.equal((await r.json()).code, "MEMBERSHIP_INACTIVE");
  }
  // /api/auth/me must NOT synthesize a fake active fallback membership when revoked!
  const meRevoked = await (await req("/api/auth/me", { cookie: liveOwnerCk })).json();
  assert.equal(meRevoked.memberships.some(m => m.storeId === "mocvi-farm" && m.status === "active"), false);

  // 20D. Membership demoted (tenant_owner -> sales_agent) while session still says tenant_owner -> live role enforced!
  db.prepare("UPDATE store_memberships SET status = 'active', role = 'sales_agent' WHERE user_id = ? AND store_id = 'mocvi-farm'").run(ownerRow.id);
  assert.equal((await req("/api/orders", { cookie: liveOwnerCk })).status, 403, "AUD-002: Demoted owner must lose tenant_owner access to /api/orders");
  assert.equal((await req("/api/media", { cookie: liveOwnerCk })).status, 403, "AUD-002: Demoted owner must lose manager access to /api/media");
  assert.equal((await req("/api/glp/pages", { cookie: liveOwnerCk })).status, 403, "AUD-002: Demoted owner must lose manager access to /api/glp/pages");
  const dealsDemoted = await (await req("/api/deals", { cookie: liveOwnerCk })).json();
  assert.equal(dealsDemoted.viewerRole, "sales_agent", "AUD-002: /api/deals must reflect live demoted role sales_agent");

  // Restore tenant_owner on mocvi-farm
  db.prepare("UPDATE store_memberships SET role = 'tenant_owner', status = 'active' WHERE user_id = ? AND store_id = 'mocvi-farm'").run(ownerRow.id);

  // 20E. Shop A accessing Shop B data -> blocked (403 CROSS_TENANT_FORBIDDEN)
  assert.equal((await req("/api/stores/aurasleep-demo/orders", { cookie: liveOwnerCk })).status, 403);
  assert.equal((await req("/api/glp/pages?store_id=aurasleep-demo", { cookie: liveOwnerCk })).status, 403);

  // 20F. Multi-membership account: exact per-tenant role & independent revocation
  db.prepare(
    "INSERT OR REPLACE INTO store_memberships (id, user_id, store_id, store_name, role, status, invited_by, created_at) " +
    "VALUES ('mem-multi-aud002', ?, 'aurasleep-demo', 'AuraSleep Demo Store', 'sales_agent', 'active', 'test', ?)"
  ).run(ownerRow.id, new Date().toISOString());
  assert.equal((await req("/api/orders", { cookie: liveOwnerCk })).status, 200); // owner on mocvi-farm
  assert.equal((await req("/api/auth/switch-store", { method: "POST", cookie: liveOwnerCk, body: { storeId: "aurasleep-demo" } })).status, 200);
  assert.equal((await req("/api/orders", { cookie: liveOwnerCk })).status, 403, "AUD-002: Only sales_agent on aurasleep-demo, cannot read orders");
  assert.equal((await (await req("/api/deals", { cookie: liveOwnerCk })).json()).viewerRole, "sales_agent");
  // Revoke aurasleep-demo membership -> immediately blocked on aurasleep-demo, still allowed to switch back to active mocvi-farm
  db.prepare("UPDATE store_memberships SET status = 'revoked' WHERE id = 'mem-multi-aud002'").run();
  assert.equal((await req("/api/deals", { cookie: liveOwnerCk })).status, 403);
  assert.equal((await req("/api/auth/switch-store", { method: "POST", cookie: liveOwnerCk, body: { storeId: "mocvi-farm" } })).status, 200);
  assert.equal((await req("/api/orders", { cookie: liveOwnerCk })).status, 200);
  assert.equal((await req("/api/auth/switch-store", { method: "POST", cookie: liveOwnerCk, body: { storeId: "aurasleep-demo" } })).status, 403);
  db.prepare("DELETE FROM store_memberships WHERE id = 'mem-multi-aud002'").run();

  // 20G. Fail-closed on DB verification failure (never silently trust stale session!)
  const failUsersDb = {
    prepare(sql) {
      if (sql.includes("FROM users WHERE id = ?")) {
        return { bind() { return { first: async () => { throw new Error("SIMULATED_DB_ERROR"); } }; } };
      }
      return env.DB.prepare(sql);
    },
  };
  assert.equal((await req("/api/orders", { cookie: liveOwnerCk, envOverride: { DB: failUsersDb } })).status, 401, "AUD-002: Must fail-closed when users status cannot be verified");

  // 20H. Expired session still rejected (401)
  const expHash = createHash("sha256").update(liveOwnerCk.split("=")[1]).digest("hex");
  db.prepare("UPDATE staging_sessions SET expires_at = '2020-01-01T00:00:00.000Z' WHERE token = ?").run(expHash);
  assert.equal((await req("/api/orders", { cookie: liveOwnerCk })).status, 401);

  // 20I. AUD-002B RISK-01: sqlite_master transient DB error MUST fail-closed (NEVER bypass users/memberships!)
  const freshOwnerCk = await loginFresh("owner.mocvi@staging.local", env.BESTSELL_OWNER_MOCVI_PASSWORD);
  db.prepare("UPDATE users SET status = 'suspended' WHERE email = 'owner.mocvi@staging.local'").run();
  const failSqliteMasterDb = {
    prepare(sql) {
      if (sql.includes("sqlite_master")) {
        return { bind() { return { first: async () => { throw new Error("SIMULATED_SQLITE_MASTER_OUTAGE"); } }; } };
      }
      return env.DB.prepare(sql);
    },
  };
  for (const ep of ["/api/orders", "/api/re-projects", "/api/deals", "/api/media", "/api/glp/pages", "/api/auth/me"]) {
    assert.equal(
      (await req(ep, { cookie: freshOwnerCk, envOverride: { DB: failSqliteMasterDb } })).status,
      401,
      `RISK-01: Suspended user + sqlite_master DB error must fail-closed (401) on ${ep}`
    );
  }
  assert.equal(
    (await req("/api/auth/login", {
      method: "POST",
      body: { email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD },
      envOverride: { DB: failSqliteMasterDb },
    })).status,
    503,
    "RISK-01: Login must fail-closed (503) when Auth V2 schema state is unverifiable"
  );

  // 20J. AUD-002B RISK-03: Suspended ENV-managed user MUST NOT receive HTTP 200, cookie, or LOGIN_SUCCESS!
  const beforeSuccessCnt = db.prepare("SELECT COUNT(*) AS c FROM auth_audit_logs WHERE email = 'owner.mocvi@staging.local' AND event_type = 'LOGIN_SUCCESS'").get().c;
  const suspEnvLogin = await req("/api/auth/login", {
    method: "POST",
    body: { email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD },
    ip: "203.0.113.240",
  });
  assert.equal(suspEnvLogin.status, 403, "RISK-03: Suspended ENV-managed user must be rejected with 403 on login");
  assert.equal((await suspEnvLogin.json()).code, "ACCOUNT_SUSPENDED");
  assert.equal(suspEnvLogin.headers.get("Set-Cookie"), null, "RISK-03: Rejected login must NOT issue Set-Cookie");
  const afterSuccessCnt = db.prepare("SELECT COUNT(*) AS c FROM auth_audit_logs WHERE email = 'owner.mocvi@staging.local' AND event_type = 'LOGIN_SUCCESS'").get().c;
  assert.equal(afterSuccessCnt, beforeSuccessCnt, "RISK-03: Rejected login must NOT log LOGIN_SUCCESS");
  // Restore active & verify normal login works again
  db.prepare("UPDATE users SET status = 'active' WHERE email = 'owner.mocvi@staging.local'").run();
  const restoredOwnerCk = await loginFresh("owner.mocvi@staging.local", env.BESTSELL_OWNER_MOCVI_PASSWORD);
  assert.equal((await req("/api/orders", { cookie: restoredOwnerCk })).status, 200);

  // 20K. AUD-002B RISK-03 (MFA path): User suspended AFTER mfa_challenge issued MUST NOT receive session on /api/auth/mfa-verify!
  const mfaTargetReg = await req("/api/auth/register", {
    method: "POST",
    body: { email: "mfa.suspended@example.test", password: "MfaSusp!Pass2026", alias: "MFA Susp", storeName: "MFA Shop" },
    ip: "203.0.113.241",
  });
  assert.equal(mfaTargetReg.status, 201);
  const mfaTargetId = (await mfaTargetReg.json()).userId;
  db.prepare("UPDATE users SET email_verified_at = ?, status = 'active' WHERE id = ?").run(new Date().toISOString(), mfaTargetId);
  const mfaUserCk = await loginFresh("mfa.suspended@example.test", "MfaSusp!Pass2026");
  const mfaSetup2 = await (await req("/api/account/mfa/setup", { method: "POST", cookie: mfaUserCk, body: {} })).json();
  const mfaCode1 = await generateTestTotp(mfaSetup2.secret);
  assert.equal((await req("/api/account/mfa/verify-enable", { method: "POST", cookie: mfaUserCk, body: { code: mfaCode1 } })).status, 200);
  // Step 1 login issues mfa_challenge while active
  const mfaStep1 = await (await req("/api/auth/login", {
    method: "POST",
    body: { email: "mfa.suspended@example.test", password: "MfaSusp!Pass2026" },
    ip: "203.0.113.242",
  })).json();
  assert.equal(mfaStep1.mfaRequired, true);
  // Admin suspends user BEFORE user submits TOTP code
  db.prepare("UPDATE users SET status = 'suspended' WHERE id = ?").run(mfaTargetId);
  const mfaCode2 = await generateTestTotp(mfaSetup2.secret);
  const mfaVerifySusp = await req("/api/auth/mfa-verify", {
    method: "POST",
    body: { challengeToken: mfaStep1.challengeToken, code: mfaCode2 },
    ip: "203.0.113.242",
  });
  assert.equal(mfaVerifySusp.status, 403, "RISK-03: /api/auth/mfa-verify must reject suspended user with 403");
  assert.equal((await mfaVerifySusp.json()).code, "ACCOUNT_SUSPENDED");
  assert.equal(mfaVerifySusp.headers.get("Set-Cookie"), null, "RISK-03: Suspended MFA verify must NOT issue session cookie");

  // 20L. AUD-002B RISK-02: DB with Auth V2 tables where ALL users are deleted MUST NOT reactivate legacy fallback!
  {
    const isoDb = new DatabaseSync(":memory:");
    for (const { tag } of journal.entries) {
      isoDb.exec(readFileSync(join(drizzleDir, tag + ".sql"), "utf8"));
    }
    const isoD1 = {
      prepare(sql) {
        return {
          bind(...args) {
            const stmt = isoDb.prepare(sql);
            return {
              first: async () => stmt.get(...args) ?? null,
              all: async () => ({ results: stmt.all(...args) }),
              run: async () => stmt.run(...args),
            };
          },
        };
      },
    };
    const rawOld = "c".repeat(64);
    const hashOld = createHash("sha256").update(rawOld).digest("hex");
    isoDb.prepare(
      "INSERT INTO staging_sessions (token, user_id, email, name, role, store_id, store_name, created_at, expires_at) VALUES (?,?,?,?,?,?,?,?,?)"
    ).run(hashOld, "usr-deleted-owner", "deleted@staging.local", "Old Owner", "tenant_owner", "mocvi-farm", "Moc Vi", "2026-11-20", "2099-01-01");
    // Ensure 0 rows in users (simulating empty or all-users-deleted Auth V2 DB)
    assert.equal(isoDb.prepare("SELECT COUNT(*) AS c FROM users").get().c, 0);
    for (const ep of ["/api/orders", "/api/re-projects", "/api/deals", "/api/media", "/api/glp/pages", "/api/platform/overview"]) {
      assert.equal(
        (await req(ep, { cookie: `bs_staging_sid=${rawOld}`, envOverride: { DB: isoD1 } })).status,
        401,
        `RISK-02: Auth V2 DB with 0 users must fail-closed (401) on ${ep}, NEVER reactivate legacy fallback`
      );
    }
  }
}

// 21. AUD-003 CSRF / ORIGIN SECURITY HARDENING SUITE
{
  const rawReq = (path, { method = "POST", cookie = null, headers = {}, body = undefined } = {}) => {
    const h = { "User-Agent": "CsrfSuite/1.0", "CF-Connecting-IP": "203.0.113.250", ...headers };
    if (cookie) h.Cookie = cookie;
    if (body !== undefined && !Object.keys(h).some(k => k.toLowerCase() === "content-type")) {
      h["Content-Type"] = "application/json";
    }
    return worker.fetch(
      new Request(ORIGIN + path, {
        method,
        headers: h,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      }),
      env,
      {}
    );
  };

  // Fresh active owner & platform admin sessions
  const loginRes = await rawReq("/api/auth/login", {
    method: "POST",
    headers: { Origin: ORIGIN, "Sec-Fetch-Site": "same-origin" },
    body: { email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD },
  });
  assert.equal(loginRes.status, 200, "AUD-003 21A: Same-origin login with Sec-Fetch-Site: same-origin must succeed");
  const ownerCk = loginRes.headers.get("Set-Cookie").split(";")[0];

  // 21A. Valid same-origin mutation succeeds (PATCH /api/account/profile)
  const okPatch = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { Origin: ORIGIN, "Sec-Fetch-Site": "same-origin" },
    body: { alias: "Owner AUD-003 OK" },
  });
  assert.equal(okPatch.status, 200, "AUD-003 21A: Valid same-origin PATCH must succeed");

  // 21B. Cross-origin cookie request -> 403 INVALID_ORIGIN
  const crossOrigin = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { Origin: "https://evil.attacker.example" },
    body: { alias: "Hacked" },
  });
  assert.equal(crossOrigin.status, 403);
  assert.equal((await crossOrigin.json()).code, "INVALID_ORIGIN");

  // 21C. Missing Origin AND missing Referer -> 403 MISSING_ORIGIN across cookie-auth mutations
  for (const [m, p, b] of [
    ["PATCH", "/api/account/profile", { alias: "NoOrigin" }],
    ["POST", "/api/auth/switch-store", { storeId: "mocvi-farm" }],
    ["POST", "/api/auth/logout", undefined],
    ["POST", "/api/account/sessions/revoke-others", undefined],
    ["POST", "/api/auth/login", { email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD }],
  ]) {
    const r = await rawReq(p, { method: m, cookie: ownerCk, body: b });
    assert.equal(r.status, 403, `AUD-003 21C: ${m} ${p} without Origin/Referer must be blocked (403)`);
    assert.equal((await r.json()).code, "MISSING_ORIGIN");
  }

  // 21D. Origin: null -> 403 INVALID_ORIGIN (even if Referer is same-origin!)
  const nullOrigin = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { Origin: "null", Referer: ORIGIN + "/saas-ui/account.html" },
    body: { alias: "NullOrigin" },
  });
  assert.equal(nullOrigin.status, 403, "AUD-003 21D: Origin: null must be rejected");
  assert.equal((await nullOrigin.json()).code, "INVALID_ORIGIN");

  // 21E. Sec-Fetch-Site: cross-site and same-site -> 403
  const crossSite = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { "Sec-Fetch-Site": "cross-site" },
    body: { alias: "CrossSite" },
  });
  assert.equal(crossSite.status, 403);
  assert.equal((await crossSite.json()).code, "CROSS_SITE_FORBIDDEN");

  const sameSiteSub = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { Origin: ORIGIN, "Sec-Fetch-Site": "same-site" },
    body: { alias: "Subdomain" },
  });
  assert.equal(sameSiteSub.status, 403, "AUD-003 21E: Sec-Fetch-Site: same-site (sibling subdomain) must be rejected");
  assert.equal((await sameSiteSub.json()).code, "INVALID_FETCH_SITE");

  // 21F. Conflicting headers (Origin same-origin BUT Sec-Fetch-Site: cross-site) -> 403 CROSS_SITE_FORBIDDEN (incl. Studio PUT!)
  const conflictAcc = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { Origin: ORIGIN, "Sec-Fetch-Site": "cross-site" },
    body: { alias: "Conflict" },
  });
  assert.equal(conflictAcc.status, 403);
  assert.equal((await conflictAcc.json()).code, "CROSS_SITE_FORBIDDEN");

  const conflictStudio = await rawReq("/api/studio/draft/home", {
    method: "PUT",
    cookie: ownerCk,
    headers: { Origin: ORIGIN, "Sec-Fetch-Site": "cross-site" },
    body: { blocks: [{ id: "b1", type: "hero", name: "H", heading: "X", subtitle: "", cta: "", bg: "#ffffff", pad: "24px" }] },
  });
  assert.equal(conflictStudio.status, 403, "AUD-003 21F: Studio PUT with conflicting Sec-Fetch-Site: cross-site must be rejected");
  assert.equal((await conflictStudio.json()).code, "CROSS_SITE_FORBIDDEN");

  // 21G. DELETE with cookie ONLY (no Origin, no Referer, no Content-Type) -> 403 MISSING_ORIGIN
  for (const delPath of [
    "/api/media/0123456789abcdef0123456789abcdef",
    "/api/account/sessions/11111111-1111-1111-1111-111111111111",
    "/api/account/store-members/usr-mocvi-editor",
  ]) {
    const rDel = await worker.fetch(new Request(ORIGIN + delPath, { method: "DELETE", headers: { Cookie: ownerCk } }), env, {});
    assert.equal(rDel.status, 403, `AUD-003 21G: DELETE ${delPath} with cookie-only must be rejected`);
    assert.equal((await rDel.json()).code, "MISSING_ORIGIN");
  }

  // 21H. Controlled fallback: missing Origin + exact same-origin Referer -> ALLOWED; spoofed Referer -> 403 INVALID_REFERER
  const validRef = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { Referer: ORIGIN + "/saas-ui/account.html", "Sec-Fetch-Site": "same-origin" },
    body: { alias: "SameOrigin Referer Fallback" },
  });
  assert.equal(validRef.status, 200, "AUD-003 21H: Missing Origin with exact same-origin Referer must succeed");

  const spoofRef = await rawReq("/api/account/profile", {
    method: "PATCH",
    cookie: ownerCk,
    headers: { Referer: "https://evil.example/" + ORIGIN },
    body: { alias: "Spoofed Referer" },
  });
  assert.equal(spoofRef.status, 403, "AUD-003 21H: Cross-origin Referer containing target origin in path must be rejected");
  assert.equal((await spoofRef.json()).code, "INVALID_REFERER");

  // 21I. Public unauthenticated checkout (no cookie, no Origin) remains compatible -> 201
  const pubOrder = await rawReq("/api/public/stores/mocvi-farm/orders", {
    method: "POST",
    body: { items: [{ sku: "MV-GT-250", qty: 1 }], fulfillmentMethod: "pickup", pickupPointId: "mocvi-q1", customerName: "Guest Checkout" },
  });
  assert.equal(pubOrder.status, 201, "AUD-003 21I: Public unauthenticated guest checkout without Origin must stay compatible");
}

// 22. AUD-001 CUSTOM DOMAIN VERIFICATION HARDENING & PREFLIGHT ALIGNMENT SUITE
{
  // Ensure mocvi-farm & aurasleep-demo have Pro entitlements (customDomain=true) for AUD-001 domain security tests
  const platCkAud1 = (await req("/api/auth/login", {
    method: "POST",
    body: { email: "admin@bestsell.local", password: env.BESTSELL_PLATFORM_ADMIN_PASSWORD },
  })).headers.get("Set-Cookie").split(";")[0];
  const ownerCkAud1 = (await req("/api/auth/login", {
    method: "POST",
    body: { email: "owner.mocvi@staging.local", password: env.BESTSELL_OWNER_MOCVI_PASSWORD },
  })).headers.get("Set-Cookie").split(";")[0];
  const auraCkAud1 = (await req("/api/auth/login", {
    method: "POST",
    body: { email: "owner.aurasleep@staging.local", password: env.BESTSELL_OWNER_AURASLEEP_PASSWORD },
  })).headers.get("Set-Cookie").split(";")[0];
  const saleCkAud1 = (await req("/api/auth/login", {
    method: "POST",
    body: { email: "sale1.mocvi@staging.local", password: env.BESTSELL_SALE1_MOCVI_PASSWORD },
  })).headers.get("Set-Cookie").split(";")[0];

  assert.equal((await req("/api/platform/tenants/mocvi-farm/entitlements", { method: "PATCH", cookie: platCkAud1, body: { planTier: "pro_agency" } })).status, 200);
  assert.equal((await req("/api/platform/tenants/aurasleep-demo/entitlements", { method: "PATCH", cookie: platCkAud1, body: { planTier: "pro_agency" } })).status, 200);

  const pMv = await (await req("/api/re-projects", {
    method: "POST",
    cookie: ownerCkAud1,
    body: { project: { slug: "aud001-mv-site", projectName: "AUD-001 MV Site" } },
  })).json();
  const pAs = await (await req("/api/re-projects", {
    method: "POST",
    cookie: auraCkAud1,
    body: { project: { slug: "aud001-as-site", projectName: "AUD-001 AS Site" } },
  })).json();

  // Group B (9, 10, 11): New domain MUST start pending & ignore client-injected verified/active/primary fields
  const addDomRes = await req(`/api/re-projects/${pMv.projectId}/domains`, {
    method: "POST",
    cookie: ownerCkAud1,
    body: { domain: "aud001-secure.vn", dnsStatus: "verified", sslStatus: "active", isPrimary: true, isActive: true },
  });
  assert.equal(addDomRes.status, 201);
  const domObj = (await addDomRes.json()).domain;
  assert.equal(domObj.dnsStatus, "pending", "AUD-001 B9: New domain must start dnsStatus=pending");
  assert.equal(domObj.sslStatus, "pending", "AUD-001 B9: New domain must start sslStatus=pending");
  assert.equal(domObj.isPrimary, false, "AUD-001 B10: Client cannot force isPrimary=true");
  assert.equal(domObj.isActive, false, "AUD-001 B11: Client cannot force isActive=true");

  // Group B (12): Cross-tenant domain ownership conflict -> 409 DOMAIN_IN_USE
  const conflictDom = await req(`/api/re-projects/${pAs.projectId}/domains`, {
    method: "POST",
    cookie: auraCkAud1,
    body: { domain: "aud001-secure.vn" },
  });
  assert.equal(conflictDom.status, 409, "AUD-001 B12: Other tenant cannot hijack claimed domain");

  // Group A (1): Mock flag UNSET + client sends mockTxtMatched=true, mockSslReady=true -> 403 MOCK_VERIFICATION_DISABLED
  const vUnset = await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST",
    cookie: ownerCkAud1,
    body: { mockTxtMatched: true, mockSslReady: true },
  });
  assert.equal(vUnset.status, 403, "AUD-001 A1: Unset mock flag MUST reject client mock fields");
  assert.equal((await vUnset.json()).code, "MOCK_VERIFICATION_DISABLED");
  const rowAfterA1 = db.prepare("SELECT dns_status, ssl_status FROM site_domains WHERE domain = 'aud001-secure.vn'").get();
  assert.equal(rowAfterA1.dns_status, "pending");
  assert.equal(rowAfterA1.ssl_status, "pending");

  // Group A (2): Mock flag "0" + client sends mock=true -> 403 MOCK_VERIFICATION_DISABLED
  const vZero = await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST",
    cookie: ownerCkAud1,
    body: { mockTxtMatched: true, mockSslReady: true },
    envOverride: { ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: "0", BESTSELL_RUNTIME_ENV: "test" },
  });
  assert.equal(vZero.status, 403, "AUD-001 A2: ALLOW_LOCAL_MOCK_DOMAIN_VERIFY=0 MUST reject mock fields");
  assert.equal((await vZero.json()).code, "MOCK_VERIFICATION_DISABLED");

  // Group A (3a): Misconfigured string env vars alone (even BESTSELL_RUNTIME_ENV=local/test + loopback/*.test/*.example/*.local + NO CF-Ray/request.cf + string-spoofed verifier) MUST ALL FAIL CLOSED (403)!
  for (const spoofOrigin of [
    "http://127.0.0.1:8103",
    "https://staging.bestsell.test",
    "https://staging.example",
    "https://dev.bestsell.local",
    "https://app.bestsell.vn",
  ]) {
    const misconfReq = await worker.fetch(
      new Request(`${spoofOrigin}/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
        method: "POST",
        headers: { Cookie: ownerCkAud1, Origin: spoofOrigin, "Content-Type": "application/json" },
        body: JSON.stringify({ mockTxtMatched: true, mockSslReady: true }),
      }),
      {
        ...env,
        ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: "1",
        BESTSELL_RUNTIME_ENV: "local",
        __LOCAL_TEST_DOMAIN_VERIFIER: "function(){ return { txtMatched: true, sslReady: true }; }",
      }
    );
    assert.equal(misconfReq.status, 403, `AUD-001B RISK-01: String env vars + ${spoofOrigin} without programmatic harness callback MUST fail closed (403)`);
    assert.equal((await misconfReq.json()).code, "MOCK_VERIFICATION_DISABLED");
  }

  // Group A (3b): Even WITH programmatic harness callback, presence of Cloudflare request.cf MUST reject mock (403)!
  const harnessVerifier = ({ body }) => ({
    txtMatched: body?.mockTxtMatched === true,
    sslReady: body?.mockSslReady === true,
  });
  const cfEdgeReq = new Request(`${ORIGIN}/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST",
    headers: { Cookie: ownerCkAud1, Origin: ORIGIN, "Content-Type": "application/json" },
    body: JSON.stringify({ mockTxtMatched: true, mockSslReady: true }),
  });
  Object.defineProperty(cfEdgeReq, "cf", { value: { colo: "SGN", country: "VN" } });
  const cfBlocked = await worker.fetch(cfEdgeReq, {
    ...env,
    ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: "1",
    __LOCAL_TEST_DOMAIN_VERIFIER: harnessVerifier,
  });
  assert.equal(cfBlocked.status, 403, "AUD-001B RISK-01: Cloudflare Edge request.cf must block mock even if callback exists");

  // Group A (3c): ALLOW_LOCAL_TRUSTED_HOST_HEADER="1" + BESTSELL_RUNTIME_ENV="local" on 127.0.0.1 WITHOUT programmatic resolver MUST ignore X-BestSell-Trusted-Host!
  const spoofHostNoHarness = await worker.fetch(
    new Request("http://127.0.0.1:8103/", {
      headers: { "X-BestSell-Trusted-Host": "aud001-secure.vn" },
    }),
    { ...env, ALLOW_LOCAL_TRUSTED_HOST_HEADER: "1", BESTSELL_RUNTIME_ENV: "local" }
  );
  assert.equal(spoofHostNoHarness.status, 302, "AUD-001B RISK-01: X-BestSell-Trusted-Host must remain ignored without programmatic local harness resolver");

  // Group A (6a): Request WITHOUT mock fields when mock is OFF -> 501 DOMAIN_VERIFICATION_NOT_IMPLEMENTED (stays pending!)
  const vNoFieldsOff = await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST",
    cookie: ownerCkAud1,
    body: {},
  });
  assert.equal(vNoFieldsOff.status, 501, "AUD-001 A6a: Verify without mock fields when mock disabled must return 501 not implemented");
  assert.equal((await vNoFieldsOff.json()).code, "DOMAIN_VERIFICATION_NOT_IMPLEMENTED");

  // Group A (6b): Request WITHOUT mock fields EVEN in isolated programmatic test harness -> 422 (NEVER auto-verifies!)
  const trustedTestEnv = {
    ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: "1",
    __LOCAL_TEST_DOMAIN_VERIFIER: harnessVerifier,
  };
  const vNoFieldsOn = await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST",
    cookie: ownerCkAud1,
    body: {},
    envOverride: trustedTestEnv,
  });
  assert.equal(vNoFieldsOn.status, 422, "AUD-001 A6b: Empty body must NEVER auto-verify even in isolated test harness");

  // Group A (5): One true, one false -> exact intermediate state, NEVER promoted to active!
  const vPartial = await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST",
    cookie: ownerCkAud1,
    body: { mockTxtMatched: true, mockSslReady: false },
    envOverride: trustedTestEnv,
  });
  assert.equal(vPartial.status, 422);
  const partialJson = await vPartial.json();
  assert.equal(partialJson.domain.dnsStatus, "verified");
  assert.equal(partialJson.domain.sslStatus, "error");
  assert.equal(partialJson.domain.isActive, false);

  // Group A (7): Unauthorized role (sales_agent) & revoked membership -> blocked (403)
  assert.equal((await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST", cookie: saleCkAud1, body: { mockTxtMatched: true, mockSslReady: true }, envOverride: trustedTestEnv,
  })).status, 403, "AUD-001 A7a: sales_agent cannot verify domain");
  const mvUserId = db.prepare("SELECT id FROM users WHERE email = 'owner.mocvi@staging.local'").get().id;
  db.prepare("UPDATE store_memberships SET status = 'revoked' WHERE user_id = ? AND store_id = 'mocvi-farm'").run(mvUserId);
  assert.equal((await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST", cookie: ownerCkAud1, body: { mockTxtMatched: true, mockSslReady: true }, envOverride: trustedTestEnv,
  })).status, 403, "AUD-001 A7b: Revoked membership cannot verify domain");
  db.prepare("UPDATE store_memberships SET status = 'active' WHERE user_id = ? AND store_id = 'mocvi-farm'").run(mvUserId);

  // Group A (8): Cross-tenant domain verify -> 403 FORBIDDEN_PROJECT / 404 DOMAIN_NOT_FOUND
  assert.equal((await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST", cookie: auraCkAud1, body: { mockTxtMatched: true, mockSslReady: true }, envOverride: trustedTestEnv,
  })).status, 403, "AUD-001 A8a: Other tenant cannot verify another tenant's project domain");
  assert.equal((await req(`/api/re-projects/${pAs.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST", cookie: auraCkAud1, body: { mockTxtMatched: true, mockSslReady: true }, envOverride: trustedTestEnv,
  })).status, 404, "AUD-001 A8b: Other tenant cannot verify domain owned by another tenant");

  // Group A (4): Valid isolated test harness + explicit both true -> 200 verified & active
  const vLocalOk = await req(`/api/re-projects/${pMv.projectId}/domains/aud001-secure.vn/verify`, {
    method: "POST", cookie: ownerCkAud1, body: { mockTxtMatched: true, mockSslReady: true }, envOverride: trustedTestEnv,
  });
  assert.equal(vLocalOk.status, 200);
  const vLocalJson = await vLocalOk.json();
  assert.equal(vLocalJson.domain.dnsStatus, "verified");
  assert.equal(vLocalJson.domain.sslStatus, "active");
  assert.equal(vLocalJson.domain.isActive, true);
  assert.equal(vLocalJson.mockMode, true);

  // Group C (13-17 + AUD-001B RISK-02): Preflight accuracy & Go-Live readiness separation
  // C13: Mock switches OFF -> mock_switches_off=pass, custom_domain_verification=warn, readyForGoLive=false
  const pfOff = await (await req("/api/platform/preflight", { cookie: platCkAud1 })).json();
  assert.equal(pfOff.checks.length, 8);
  const chkMockOff = pfOff.checks.find(c => c.id === "mock_switches_off");
  assert.equal(chkMockOff.status, "pass");
  assert.equal(chkMockOff.mockSwitchesDisabled, true);
  assert.ok(chkMockOff.detail.includes("ALLOW_LOCAL_MOCK_DOMAIN_VERIFY") && chkMockOff.detail.includes("ALLOW_LOCAL_TRUSTED_HOST_HEADER"));
  const chkDomReal = pfOff.checks.find(c => c.id === "custom_domain_verification");
  assert.equal(chkDomReal.status, "warn");
  assert.equal(chkDomReal.realDomainVerificationSupported, false);
  assert.equal(chkDomReal.customDomainReadyForProduction, false);

  // C14a: Real mock switch ON without programmatic harness (even with BESTSELL_RUNTIME_ENV=local!) -> FAIL & readyForGoLive=false!
  const pfMockFail = await (await req("/api/platform/preflight", {
    cookie: platCkAud1,
    envOverride: { ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: "1", BESTSELL_RUNTIME_ENV: "local", ALLOW_LOCAL_MOCK_DNS: "0", ALLOW_LOCAL_HOST_OVERRIDE: "0" },
  })).json();
  assert.equal(pfMockFail.checks.find(c => c.id === "mock_switches_off").status, "fail", "AUD-001B: Mock env flag ON without local harness MUST report fail");
  assert.equal(pfMockFail.summary.readyForGoLive, false);
  assert.equal(pfMockFail.summary.readiness.mockSwitchesDisabled, false);

  // C14b: Real mock switch ON with programmatic local harness -> WARN
  const pfMockLocal = await (await req("/api/platform/preflight", {
    cookie: platCkAud1,
    envOverride: trustedTestEnv,
  })).json();
  assert.equal(pfMockLocal.checks.find(c => c.id === "mock_switches_off").status, "warn");

  // C15/C16: Email provider http_relay with missing / http:// / localhost / old-var-name-only URL -> FAIL
  for (const badEnv of [
    { BESTSELL_EMAIL_PROVIDER: "http_relay", BESTSELL_EMAIL_WEBHOOK_URL: "https://relay.example.com/send" },
    { BESTSELL_EMAIL_PROVIDER: "http_relay", BESTSELL_EMAIL_RELAY_URL: "http://relay.example.com/send" },
    { BESTSELL_EMAIL_PROVIDER: "http_relay", BESTSELL_EMAIL_RELAY_URL: "https://localhost:8443/send" },
    { BESTSELL_EMAIL_PROVIDER: "http_relay", BESTSELL_EMAIL_RELAY_URL: "https://user:pass@relay.example.com/send" },
    { BESTSELL_EMAIL_PROVIDER: "unknown_smtp", BESTSELL_EMAIL_RELAY_URL: "https://relay.example.com/send" },
  ]) {
    const pfBadEmail = await (await req("/api/platform/preflight", { cookie: platCkAud1, envOverride: badEnv })).json();
    const emChk = pfBadEmail.checks.find(c => c.id === "email_provider");
    assert.equal(emChk.status, "fail", `AUD-001 C16: Invalid email config must FAIL: ${JSON.stringify(badEnv)}`);
    assert.equal(emChk.configurationValid, false);
    assert.equal(emChk.deliveryVerified, false);
  }

  // C17 + RISK-02: Even when ALL 7 other checks are PASS (admin MFA enabled + outbox=0 + valid HTTPS email relay + mock switches OFF + SEO=1 + CSP=enforce),
  // Preflight MUST STILL report readyForGoLive === false because real DNS/SSL verification is NOT yet implemented!
  db.prepare("UPDATE users SET mfa_enabled = 1, mfa_secret = 'JBSWY3DPEHPK3PXP' WHERE email = 'admin@bestsell.local'").run();
  const pfAllConfigGreen = await (await req("/api/platform/preflight", {
    cookie: platCkAud1,
    envOverride: {
      ALLOW_STAGING_EMAIL_OUTBOX: "0",
      BESTSELL_EMAIL_PROVIDER: "http_relay",
      BESTSELL_EMAIL_RELAY_URL: "https://mail-relay.example.com/v1/send",
      ALLOW_PUBLIC_SEO_INDEX: "1",
      CSP_MODE: "enforce",
    },
  })).json();
  db.prepare("UPDATE users SET mfa_enabled = 0, mfa_secret = NULL WHERE email = 'admin@bestsell.local'").run();

  const goodEmChk = pfAllConfigGreen.checks.find(c => c.id === "email_provider");
  assert.equal(goodEmChk.status, "pass");
  assert.equal(goodEmChk.configurationValid, true);
  assert.equal(goodEmChk.deliveryVerified, false, "AUD-001 C17: Preflight must distinguish configuration valid from delivery verified");
  assert.ok(goodEmChk.detail.includes("BESTSELL_EMAIL_RELAY_URL"));

  assert.equal(pfAllConfigGreen.summary.total, 8);
  assert.equal(pfAllConfigGreen.summary.pass, 7);
  assert.equal(pfAllConfigGreen.summary.warn, 1);
  assert.equal(pfAllConfigGreen.summary.fail, 0);
  assert.equal(pfAllConfigGreen.summary.readyForGoLive, false, "AUD-001B RISK-02: readyForGoLive MUST be false when real DNS/SSL verification is not implemented");
  assert.equal(pfAllConfigGreen.summary.readiness.mockSwitchesDisabled, true);
  assert.equal(pfAllConfigGreen.summary.readiness.realDomainVerificationSupported, false);
  assert.equal(pfAllConfigGreen.summary.readiness.customDomainReadyForProduction, false);
  assert.equal(pfAllConfigGreen.summary.readiness.coreConfigReady, true);
  assert.equal(pfAllConfigGreen.summary.readiness.emailConfigurationValid, true);
  assert.equal(pfAllConfigGreen.summary.readiness.emailDeliveryVerified, false);
  assert.equal(pfAllConfigGreen.summary.readiness.overallDeploymentReady, false);
}

console.log("PASS: ALL BESTSELL V2 P0 + P0.2 + P1 + P2 + GROWTH PACK + AUDIT V1 + AUD-002/002B + AUD-003 + AUD-001/001B TESTS PASSED");

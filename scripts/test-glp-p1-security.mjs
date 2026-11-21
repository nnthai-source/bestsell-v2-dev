import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import vm from "node:vm";

const ROOT = resolve(process.argv[2] || process.cwd());
const worker = (await import(pathToFileURL(join(ROOT, "worker/index.js")))).default;

// =========================================================================
// 1. CLIENT-SIDE SANITIZER ADVERSARIAL BYPASS MATRIX
// =========================================================================
{
  const libSrc = readFileSync(join(ROOT, "saas-ui/js/glp-section-library.js"), "utf8");
  const sb = {
    window: {},
    URL,
    document: { documentElement: { lang: "", setAttribute() {} }, title: "" },
  };
  sb.globalThis = sb;
  sb.window = sb;
  vm.runInNewContext(libSrc, sb);
  const { sanitizeHref, sanitizeImgUrl, sanitizeStyleOverrides } = sb.BestSellGlpSecurity;

  const badHrefs = [
    "//evil.example/phish",
    "/\\evil.example/phish",
    "\\/evil.example/phish",
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "java\tscript:alert(1)",
    "java\nscript:alert(1)",
    "java\rscript:alert(1)",
    "\u0000javascript:alert(1)",
    "%6a%61%76%61%73%63%72%69%70%74:alert(1)",
    "&#106;avascript:alert(1)",
    "&#x6a;avascript:alert(1)",
    "java&#x09;script:alert(1)",
    "vbscript:msgbox(1)",
    "data:text/html,<script>alert(1)</script>",
    "https://user:pass@evil.example/secret",
    "/../../etc/passwd",
    "http://insecure.example/x",
  ];
  for (const bad of badHrefs) {
    assert.equal(sanitizeHref(bad), "#", `Client sanitizeHref MUST block: ${JSON.stringify(bad)}`);
  }
  assert.equal(sanitizeHref("#sec-pricing"), "#sec-pricing");
  assert.equal(sanitizeHref("/bds"), "/bds");
  assert.equal(sanitizeHref("https://bestsell.vn/demo"), "https://bestsell.vn/demo");
  assert.equal(sanitizeHref("mailto:hello@bestsell.vn"), "mailto:hello@bestsell.vn");
  assert.equal(sanitizeHref("tel:+84819005040"), "tel:+84819005040");

  const badImgs = [
    "../../worker/index.js",
    "/assets/images/../../worker/index.js",
    "//evil.example/x.jpg",
    "javascript:alert(1)",
    "data:image/svg+xml,<svg onload=alert(1)>",
    "https://cdn.example/x.svg",
    "https://user:pass@cdn.example/a.jpg",
    "/assets/images/a.jpg\u0000.png",
  ];
  for (const bad of badImgs) {
    assert.equal(sanitizeImgUrl(bad), "", `Client sanitizeImgUrl MUST block: ${JSON.stringify(bad)}`);
  }
  assert.equal(sanitizeImgUrl("/assets/images/glp/lp01_vn_hero.jpg"), "/assets/images/glp/lp01_vn_hero.jpg");
  assert.equal(sanitizeImgUrl("/api/public/media/0123456789abcdef0123456789abcdef"), "/api/public/media/0123456789abcdef0123456789abcdef");

  const cleanCss = sanitizeStyleOverrides({
    bg: "#fff;background:url(https://evil)",
    ink: "\\75rl(x)",
    accent: "expression(alert(1))",
    py: "999px",
    radius: "12px\ncolor:red",
    position: "fixed",
  });
  assert.equal(Object.keys(cleanCss).length, 0, "Client sanitizeStyleOverrides MUST reject all malicious CSS payloads");
  const okCss = sanitizeStyleOverrides({ bg: "#faf8f5", ink: "#111", py: "64px", radius: "8px" });
  assert.equal(okCss.bg, "#faf8f5");
  assert.equal(okCss.py, "64px");
}

// =========================================================================
// 2. SERVER-SIDE P1.1 SECURITY, TENANT ISOLATION, STALE LOCALES & IMMUTABLE SNAPSHOT
// =========================================================================
const db = new DatabaseSync(":memory:");
db.exec("PRAGMA foreign_keys = ON;");
const drizzleDir = join(ROOT, "drizzle");
const journal = JSON.parse(readFileSync(join(drizzleDir, "meta/_journal.json"), "utf8"));
for (const { tag } of journal.entries) {
  db.exec(readFileSync(join(drizzleDir, tag + ".sql"), "utf8"));
}
// Verify 0013 idempotency directly
db.exec(readFileSync(join(drizzleDir, "0013_add_glp_pages_and_versions.sql"), "utf8"));

let failSqlOncePattern = null;

function createDbAdapter(sqliteDb) {
  const execStmt = (stmt, sql, args) => {
    if (failSqlOncePattern && sql.includes(failSqlOncePattern)) {
      failSqlOncePattern = null;
      throw new Error(`SIMULATED_MID_PUBLISH_DB_FAILURE: ${sql.slice(0, 60)}`);
    }
    return stmt.run(...args);
  };
  return {
    prepare(sql) {
      return {
        bind(...args) {
          const stmt = sqliteDb.prepare(sql);
          return {
            _execInBatch: () => execStmt(stmt, sql, args),
            first: async () => stmt.get(...args) ?? null,
            all: async () => ({ results: stmt.all(...args) }),
            run: async () => execStmt(stmt, sql, args),
          };
        },
      };
    },
    async batch(stmts) {
      sqliteDb.exec("BEGIN IMMEDIATE;");
      try {
        const results = [];
        for (const s of stmts) {
          results.push(s._execInBatch ? s._execInBatch() : await s.run());
        }
        sqliteDb.exec("COMMIT;");
        return results;
      } catch (err) {
        try { sqliteDb.exec("ROLLBACK;"); } catch {}
        throw err;
      }
    },
  };
}

const baseEnv = {
  DB: createDbAdapter(db),
  BESTSELL_OWNER_MOCVI_PASSWORD: "OwnerMocVi!P1Test2026",
  BESTSELL_OWNER_AURASLEEP_PASSWORD: "OwnerAura!P1Test2026",
  BESTSELL_EDITOR_MOCVI_PASSWORD: "EditorMocVi!P1Test2026",
  BESTSELL_SALE1_MOCVI_PASSWORD: "Sale1MocVi!P1Test2026",
  BESTSELL_SALE2_MOCVI_PASSWORD: "Sale2MocVi!P1Test2026",
  BESTSELL_PLATFORM_ADMIN_PASSWORD: "PlatformAdmin!P1Test2026",
  ENABLE_GLP_P1: "1",
};

async function req(path, { method = "GET", cookie = "", body = null, envOverride = null, origin = "https://staging.bestsell.local", secFetchSite = null } = {}) {
  const headers = new Headers();
  if (cookie) headers.set("Cookie", cookie);
  if (method !== "GET" && method !== "HEAD") {
    if (origin !== null) headers.set("Origin", origin);
    headers.set("Content-Type", "application/json");
  }
  if (secFetchSite !== null) headers.set("Sec-Fetch-Site", secFetchSite);
  const r = new Request("https://staging.bestsell.local" + path, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });
  return worker.fetch(r, envOverride ? { ...baseEnv, ...envOverride } : baseEnv);
}

async function login(email, password) {
  const r = await req("/api/auth/login", { method: "POST", body: { email, password } });
  assert.equal(r.status, 200, `Login failed for ${email}`);
  return r.headers.get("Set-Cookie").split(";")[0];
}

const ownerA = await login("owner.mocvi@staging.local", baseEnv.BESTSELL_OWNER_MOCVI_PASSWORD);
const ownerB = await login("owner.aurasleep@staging.local", baseEnv.BESTSELL_OWNER_AURASLEEP_PASSWORD);
const saleA = await login("sale1.mocvi@staging.local", baseEnv.BESTSELL_SALE1_MOCVI_PASSWORD);

// 2A. Unauthenticated & Forbidden Role
assert.equal((await req("/api/glp/pages")).status, 401);
assert.equal((await req("/api/glp/pages", { cookie: saleA })).status, 403);

// 2B. Spoofed store_id from client -> explicit 403 CROSS_TENANT_FORBIDDEN + audit log
const spoofRes = await req("/api/glp/pages?store_id=aurasleep-demo", { cookie: ownerA });
assert.equal(spoofRes.status, 403);
assert.equal((await spoofRes.json()).code, "CROSS_TENANT_FORBIDDEN");
const auditHit = db.prepare("SELECT event_type FROM auth_audit_logs WHERE event_type = 'GLP_CROSS_TENANT_BLOCKED'").get();
assert.ok(auditHit, "Cross-tenant spoofing attempt must be recorded in auth_audit_logs");

// 2C. Server-side rejection of URL/CSS/Traversal attack payloads
const validSections = [
  { id: "sec-header", group: "header", tone: "default", visible: true, styleOverrides: {}, baseContent: { brandName: "An Lạc", ctaHref: "#glp-form", links: [{ label: "SP", href: "#sec-hero" }] } },
  { id: "sec-hero", group: "hero", variant: "commerce-split", tone: "default", visible: true, media: { hero: "/assets/images/glp/lp01_vn_hero.jpg" }, styleOverrides: { bg: "#fffcf7" }, baseContent: { heading: "Tiêu đề gốc v1", primaryHref: "#glp-form" } },
];

for (const badPayload of [
  { name: "protocol-relative href", mutate: s => { s[0].baseContent.ctaHref = "//evil.example/x"; } },
  { name: "encoded javascript href", mutate: s => { s[0].baseContent.ctaHref = "%6a%61%76%61%73%63%72%69%70%74:alert(1)"; } },
  { name: "entity javascript href", mutate: s => { s[0].baseContent.links[0].href = "&#106;avascript:alert(1)"; } },
  { name: "control char href", mutate: s => { s[0].baseContent.ctaHref = "java\tscript:alert(1)"; } },
  { name: "svg data img", mutate: s => { s[1].media.hero = "data:image/svg+xml,<svg/>"; } },
  { name: "path traversal img", mutate: s => { s[1].media.hero = "/assets/images/../../worker/index.js"; } },
  { name: "css url injection", mutate: s => { s[1].styleOverrides = { bg: "#fff;background:url(https://evil)" }; } },
  { name: "css unknown key", mutate: s => { s[1].styleOverrides = { position: "fixed" }; } },
]) {
  const clone = JSON.parse(JSON.stringify(validSections));
  badPayload.mutate(clone);
  const res = await req("/api/glp/pages", {
    method: "POST",
    cookie: ownerA,
    body: { slug: "bad-page", title: "Bad", themeId: "lp01-vn-commerce", baseLocale: "vi", sections: clone },
  });
  assert.equal(res.status, 400, `Server MUST reject ${badPayload.name} with 400`);
}

// 2B-CSRF. Strict CSRF enforcement on ALL mutating /api/glp/* methods (C1)
{
  const csrfPayload = { slug: "csrf-check", title: "CSRF Check", themeId: "lp01-vn-commerce", baseLocale: "vi", sections: validSections };
  for (const verb of ["POST", "PUT", "PATCH", "DELETE"]) {
    const missingOriginRes = await req("/api/glp/pages", {
      method: verb,
      cookie: ownerA,
      origin: null,
      body: verb === "DELETE" ? null : csrfPayload,
    });
    assert.equal(missingOriginRes.status, 403, `C1: ${verb} /api/glp/* with missing Origin MUST be rejected with 403`);
  }
  const badOriginRes = await req("/api/glp/pages", { method: "POST", cookie: ownerA, origin: "https://evil.example", body: csrfPayload });
  assert.equal(badOriginRes.status, 403, "C1: Mutating /api/glp/* with mismatched Origin MUST be rejected with 403");
  const crossSiteRes = await req("/api/glp/pages", { method: "POST", cookie: ownerA, secFetchSite: "cross-site", body: csrfPayload });
  assert.equal(crossSiteRes.status, 403, "C1: Mutating /api/glp/* with Sec-Fetch-Site: cross-site MUST be rejected with 403");
}

// 2D. Create valid GLP page on Tenant A (mocvi-farm)
const createRes = await req("/api/glp/pages", {
  method: "POST",
  cookie: ownerA,
  body: { slug: "an-lac-lp01", title: "An Lạc LP01", themeId: "lp01-vn-commerce", baseLocale: "vi", sections: validSections },
});
assert.equal(createRes.status, 201);
const { page: pageA, version: v1 } = await createRes.json();
assert.equal(pageA.storeId, "mocvi-farm");
assert.equal(v1.versionNum, 1);

// Tenant B CANNOT read, edit, publish, or restore Tenant A's page
assert.equal((await req(`/api/glp/pages/${pageA.id}`, { cookie: ownerB })).status, 404);
assert.equal((await req(`/api/glp/pages/${pageA.id}/publish`, { method: "POST", cookie: ownerB, body: {} })).status, 404);

// 2E. Multilingual Lifecycle + D2 Immutable Published Locale Snapshot + D3 Complete Stale Detection (add/delete/modify)
assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/en`, {
  method: "PUT",
  cookie: ownerA,
  body: { overrides: { "sec-hero": { content: { heading: "Published English v1" } } }, seo: { title: "EN Title v1" } },
})).status, 200);

// Publish before approving 'en' -> 'en' must NOT be publicly visible!
const pub1 = await (await req(`/api/glp/pages/${pageA.id}/publish`, { method: "POST", cookie: ownerA, body: {} })).json();
assert.equal(pub1.promotedLocales.length, 0);
assert.equal((await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=vi")).status, 200);
assert.equal((await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=en")).status, 404, "Unapproved draft locale must NEVER be exposed publicly");

// Approve 'en' & Publish -> now 'en' is publicly served with its own v1 snapshot (2 sections)
assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/en/approve`, { method: "POST", cookie: ownerA, body: {} })).status, 200);
const pub2 = await (await req(`/api/glp/pages/${pageA.id}/publish`, { method: "POST", cookie: ownerA, body: {} })).json();
assert.deepEqual(pub2.promotedLocales, ["en"]);
const pubEn1 = await (await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=en")).json();
assert.equal(pubEn1.page.localeOverrides["sec-hero"].content.heading, "Published English v1");
assert.deepEqual(pubEn1.page.sections.map(s => s.id), ["sec-header", "sec-hero"]);

// Add unapproved 'zh' draft
assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/zh`, {
  method: "PUT",
  cookie: ownerA,
  body: { overrides: { "sec-hero": { content: { heading: "未审核中文草稿" } } } },
})).status, 200);

// D3-ADD + D3-MODIFY: Edit base 'vi' (modify sec-hero + ADD brand-new sec-new)
// -> 'en' MUST transition to 'needs_update' with BOTH 'sec-hero' AND 'sec-new' in staleSectionIds!
const editedSectionsV2 = JSON.parse(JSON.stringify(validSections));
editedSectionsV2[1].baseContent.heading = "Tiêu đề gốc v2 đã cập nhật";
editedSectionsV2.push({
  id: "sec-new",
  group: "cta",
  tone: "accent",
  visible: true,
  styleOverrides: {},
  baseContent: { heading: "Khuyến mãi mới chỉ có ở v2", primaryHref: "#glp-form" },
});
const draftEdit = await (await req(`/api/glp/pages/${pageA.id}/draft`, {
  method: "PUT",
  cookie: ownerA,
  body: { title: "An Lạc LP01", themeId: "lp01-vn-commerce", sections: editedSectionsV2 },
})).json();
assert.equal(draftEdit.staleLocales.length, 1);
assert.equal(draftEdit.staleLocales[0].locale, "en");
assert.ok(draftEdit.staleLocales[0].staleSectionIds.includes("sec-hero"), "D3: Modified section sec-hero must be detected as stale");
assert.ok(draftEdit.staleLocales[0].staleSectionIds.includes("sec-new"), "D3: Newly added section sec-new must be detected as stale");

// D2 CRITICAL: Publish v2 base 'vi' while 'en' is 'needs_update'
// -> Public 'vi' serves v2 (3 sections, incl. sec-new),
// -> Public 'en' MUST STILL serve immutable v1 snapshot (ONLY 2 sections: sec-header & sec-hero, NO sec-new mixed in, base heading v1, override v1)!
const pub3 = await (await req(`/api/glp/pages/${pageA.id}/publish`, { method: "POST", cookie: ownerA, body: {} })).json();
assert.equal(pub3.promotedLocales.length, 0);
const pubViV2 = await (await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=vi")).json();
assert.deepEqual(pubViV2.page.sections.map(s => s.id), ["sec-header", "sec-hero", "sec-new"]);
assert.equal(pubViV2.page.sections[1].baseContent.heading, "Tiêu đề gốc v2 đã cập nhật");

const pubEnStillV1 = await (await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=en")).json();
assert.deepEqual(pubEnStillV1.page.sections.map(s => s.id), ["sec-header", "sec-hero"], "D2: Needs-update locale MUST NOT mix newly published v2 base sections into its immutable v1 snapshot");
assert.equal(pubEnStillV1.page.sections[1].baseContent.heading, "Tiêu đề gốc v1", "D2: Immutable v1 base section snapshot for 'en' must stay intact");
assert.equal(pubEnStillV1.page.localeOverrides["sec-hero"].content.heading, "Published English v1", "D2: Published translation overrides must stay live untouched during needs_update");
assert.equal((await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=zh")).status, 404, "Unapproved zh draft must remain blocked");

// Now update 'en' for v2, approve, and republish -> 'en' snapshot atomically upgrades to v2 (3 sections)
assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/en`, {
  method: "PUT",
  cookie: ownerA,
  body: {
    overrides: {
      "sec-hero": { content: { heading: "Published English v2" } },
      "sec-new": { content: { heading: "New Promo v2 EN" } },
    },
    seo: { title: "EN Title v2" },
  },
})).status, 200);
assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/en/approve`, { method: "POST", cookie: ownerA, body: {} })).status, 200);
const pub4 = await (await req(`/api/glp/pages/${pageA.id}/publish`, { method: "POST", cookie: ownerA, body: {} })).json();
assert.deepEqual(pub4.promotedLocales, ["en"]);
const pubEnV2 = await (await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=en")).json();
assert.deepEqual(pubEnV2.page.sections.map(s => s.id), ["sec-header", "sec-hero", "sec-new"]);
assert.equal(pubEnV2.page.localeOverrides["sec-new"].content.heading, "New Promo v2 EN");

// D3-ADD ONLY & D3-DELETE ONLY:
// 1) Add a section ('sec-added-only') without modifying existing sections -> MUST mark approved 'en' as 'needs_update'
const addOnlySections = JSON.parse(JSON.stringify(editedSectionsV2));
addOnlySections.push({
  id: "sec-added-only",
  group: "faq",
  tone: "default",
  visible: true,
  styleOverrides: {},
  baseContent: { heading: "Câu hỏi mới" },
});
const addOnlyRes = await (await req(`/api/glp/pages/${pageA.id}/draft`, {
  method: "PUT",
  cookie: ownerA,
  body: { title: "An Lạc LP01", themeId: "lp01-vn-commerce", sections: addOnlySections },
})).json();
assert.equal(addOnlyRes.staleLocales.length, 1, "D3: Adding a new section alone must trigger stale detection");
assert.deepEqual(addOnlyRes.staleLocales[0].staleSectionIds, ["sec-added-only"]);

// Re-approve 'en' on the 4-section draft (without deleting existing overrides)
const enBeforeDel = await (await req(`/api/glp/pages/${pageA.id}`, { cookie: ownerA })).json();
assert.equal(enBeforeDel.page.locales.find(l => l.locale === "en").overrides["sec-hero"].content.heading, "Published English v2", "D3: Stale detection must NEVER delete translations");
assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/en/approve`, { method: "POST", cookie: ownerA, body: {} })).status, 200);

// 2) Delete a section ('sec-added-only') without modifying other sections -> MUST mark approved 'en' as 'needs_update'
const deleteOnlyRes = await (await req(`/api/glp/pages/${pageA.id}/draft`, {
  method: "PUT",
  cookie: ownerA,
  body: { title: "An Lạc LP01", themeId: "lp01-vn-commerce", sections: editedSectionsV2 },
})).json();
assert.equal(deleteOnlyRes.staleLocales.length, 1, "D3: Deleting a section from base must trigger stale detection");
assert.deepEqual(deleteOnlyRes.staleLocales[0].staleSectionIds, ["sec-added-only"]);

// D1 CRITICAL: Atomic Mid-Publish Failure Injection & Full Rollback
{
  // Prepare a v3 draft + approved 'en' v3 draft ready to publish
  const v3Sections = JSON.parse(JSON.stringify(editedSectionsV2));
  v3Sections[1].baseContent.heading = "Tiêu đề gốc v3 SHOULD ROLLBACK";
  assert.equal((await req(`/api/glp/pages/${pageA.id}/draft`, {
    method: "PUT",
    cookie: ownerA,
    body: { title: "An Lạc LP01", themeId: "lp01-vn-commerce", sections: v3Sections },
  })).status, 200);
  assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/en`, {
    method: "PUT",
    cookie: ownerA,
    body: { overrides: { "sec-hero": { content: { heading: "English v3 SHOULD ROLLBACK" } } }, seo: { title: "EN Title v3" } },
  })).status, 200);
  assert.equal((await req(`/api/glp/pages/${pageA.id}/locales/en/approve`, { method: "POST", cookie: ownerA, body: {} })).status, 200);

  // Capture exact pre-publish DB state across all 3 tables
  const prePage = db.prepare("SELECT published_json, published_at FROM glp_pages WHERE id = ?").get(pageA.id);
  const preLoc = db.prepare("SELECT published_overrides_json, published_at FROM glp_page_locales WHERE page_id = ? AND locale = 'en'").get(pageA.id);
  const preVerCount = db.prepare("SELECT COUNT(*) AS c FROM glp_page_versions WHERE page_id = ?").get(pageA.id).c;

  // Inject failure midway #1 (on UPDATE glp_page_locales after UPDATE glp_pages)
  failSqlOncePattern = "UPDATE glp_page_locales SET published_overrides_json";
  const failedPubRes1 = await req(`/api/glp/pages/${pageA.id}/publish`, { method: "POST", cookie: ownerA, body: {} });
  assert.equal(failedPubRes1.status, 500, "D1: Mid-publish failure on glp_page_locales must return 500");
  assert.equal((await failedPubRes1.json()).code, "GLP_PUBLISH_FAILED");
  assert.equal(db.prepare("SELECT published_json FROM glp_pages WHERE id = ?").get(pageA.id).published_json, prePage.published_json, "D1: glp_pages must roll back when glp_page_locales fails");

  // Inject failure midway #2 (on INSERT INTO glp_page_versions after glp_pages & glp_page_locales updates)
  failSqlOncePattern = "INSERT INTO glp_page_versions";
  const failedPubRes = await req(`/api/glp/pages/${pageA.id}/publish`, { method: "POST", cookie: ownerA, body: {} });
  assert.equal(failedPubRes.status, 500, "D1: Mid-publish DB failure must return 500");
  assert.equal((await failedPubRes.json()).code, "GLP_PUBLISH_FAILED");

  // Verify 100% atomic rollback — ZERO partial publish state in glp_pages, glp_page_locales, or glp_page_versions!
  const postPage = db.prepare("SELECT published_json, published_at FROM glp_pages WHERE id = ?").get(pageA.id);
  const postLoc = db.prepare("SELECT published_overrides_json, published_at FROM glp_page_locales WHERE page_id = ? AND locale = 'en'").get(pageA.id);
  const postVerCount = db.prepare("SELECT COUNT(*) AS c FROM glp_page_versions WHERE page_id = ?").get(pageA.id).c;

  assert.equal(postPage.published_json, prePage.published_json, "D1: glp_pages.published_json must roll back completely on mid-publish failure");
  assert.equal(postPage.published_at, prePage.published_at, "D1: glp_pages.published_at must roll back completely on mid-publish failure");
  assert.equal(postLoc.published_overrides_json, preLoc.published_overrides_json, "D1: glp_page_locales.published_overrides_json must roll back completely on mid-publish failure");
  assert.equal(postLoc.published_at, preLoc.published_at, "D1: glp_page_locales.published_at must roll back completely on mid-publish failure");
  assert.equal(postVerCount, preVerCount, "D1: glp_page_versions count must remain unchanged on mid-publish failure");

  // Verify public endpoints still serve v2 cleanly with zero partial v3 leak
  const pubViAfterFail = await (await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=vi")).json();
  const pubEnAfterFail = await (await req("/api/public/glp/mocvi-farm/an-lac-lp01?lang=en")).json();
  assert.equal(pubViAfterFail.page.sections[1].baseContent.heading, "Tiêu đề gốc v2 đã cập nhật");
  assert.equal(pubEnAfterFail.page.localeOverrides["sec-hero"].content.heading, "Published English v2");
}

// 2F. Single-Section Restore from Version History
const versionsRes = await (await req(`/api/glp/pages/${pageA.id}/versions`, { cookie: ownerA })).json();
assert.ok(versionsRes.versions.length >= 3);
const v1Entry = versionsRes.versions.find(v => v.versionNum === 1);
const restoreRes = await req(`/api/glp/pages/${pageA.id}/restore/${v1Entry.id}`, {
  method: "POST",
  cookie: ownerA,
  body: { sectionId: "sec-hero" },
});
assert.equal(restoreRes.status, 200);
const afterRestore = await (await req(`/api/glp/pages/${pageA.id}`, { cookie: ownerA })).json();
assert.equal(afterRestore.page.sections.find(s => s.id === "sec-hero").baseContent.heading, "Tiêu đề gốc v1");

// 2G. Non-Destructive Kill-Switch Rollback (ENABLE_GLP_P1="0") preserves ALL data!
const killAdmin = await req("/api/glp/pages", { cookie: ownerA, envOverride: { ENABLE_GLP_P1: "0" } });
assert.equal(killAdmin.status, 503);
assert.equal((await killAdmin.json()).code, "GLP_FEATURE_DISABLED");
const killPublic = await req("/api/public/glp/mocvi-farm/an-lac-lp01", { envOverride: { ENABLE_GLP_P1: "0" } });
assert.equal(killPublic.status, 503);
assert.equal(db.prepare("SELECT COUNT(*) AS c FROM glp_pages").get().c, 1, "Kill-switch must NEVER delete data");

// 2H. Live membership revocation check in store_memberships
db.prepare("UPDATE store_memberships SET status = 'revoked' WHERE user_id = (SELECT id FROM users WHERE email = 'owner.mocvi@staging.local') AND store_id = 'mocvi-farm'").run();
const removedRes = await req("/api/glp/pages", { cookie: ownerA });
assert.equal(removedRes.status, 403, "Revoked member in store_memberships must be blocked immediately at server");

console.log("PASS: ALL SPEC-GLP-ML-V1.1 P1.1 SECURITY, ADVERSARIAL SANITIZER, TENANT ISOLATION, STALE TRANSLATION, IMMUTABLE SNAPSHOT & KILL-SWITCH TESTS PASSED");

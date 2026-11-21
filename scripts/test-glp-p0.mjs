import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import vm from "node:vm";

const ROOT = resolve(process.argv[2] || process.cwd());
const SAAS = join(ROOT, "saas-ui");

const libSrc = readFileSync(join(SAAS, "js/glp-section-library.js"), "utf8");
const dataSrc = readFileSync(join(SAAS, "js/glp-demo-data.js"), "utf8");
const tokensCss = readFileSync(join(SAAS, "css/glp-tokens.css"), "utf8");
const sectionsCss = readFileSync(join(SAAS, "css/glp-sections.css"), "utf8");
const manifest = JSON.parse(readFileSync(join(SAAS, "demos/glp/asset-rights-manifest.json"), "utf8"));

// 1. Zero external network / paid AI API calls in P0 engine & demo data
assert.equal(/\bfetch\s*\(/i.test(libSrc), false, "P0 engine must NEVER invoke fetch() or external AI APIs");
assert.equal(/\bXMLHttpRequest\b/i.test(libSrc), false, "P0 engine must NEVER invoke XHR");
assert.equal(/\blocalStorage\b/i.test(libSrc), false, "P0 engine must NEVER persist user PII in localStorage");
assert.equal(/https?:\/\/fonts\.googleapis/i.test(tokensCss + sectionsCss), false, "Zero external CDN fonts");

// 2. Load data & engine in VM sandbox (with minimal mock DOM)
const sandbox = {
  window: {},
  document: {
    documentElement: { lang: "", attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } },
    title: "",
  },
};
sandbox.globalThis = sandbox;
sandbox.window = sandbox;
vm.runInNewContext(libSrc, sandbox);
vm.runInNewContext(dataSrc, sandbox);

const { LP01, LP03, LP08 } = sandbox.BestSellGlpDemos;
const { GlpPageEngine, LIBRARY_SNIPPETS } = sandbox.BestSellGlpEngine;

// 3. Exact 12 sections, 3 distinct Hero variants, 3 distinct themes, 3 required locales each
const specs = [
  { key: "LP01", doc: LP01, theme: "lp01-vn-commerce", heroVar: "commerce-split", locales: ["vi", "en", "zh"], html: "lp01-vietnam-commerce.html" },
  { key: "LP03", doc: LP03, theme: "lp03-seoul-minimal", heroVar: "editorial-minimal", locales: ["ko", "vi", "en"], html: "lp03-seoul-minimal.html" },
  { key: "LP08", doc: LP08, theme: "lp08-london-pro", heroVar: "b2b-executive", locales: ["en", "fr", "vi"], html: "lp08-london-professional.html" },
];

const manifestPaths = new Set((manifest.assets || []).map(a => a.path));
assert.ok(manifestPaths.size >= 10, "Asset rights manifest must document all demo assets");
for (const entry of manifest.assets) {
  assert.ok(entry.sourceType && entry.rightsStatus, `Asset ${entry.path} must declare sourceType and rightsStatus`);
  assert.equal(entry.commercialProductionCleared, false, `P0 demo asset ${entry.path} must NOT be falsely marked commercialProductionCleared`);
  const diskPath = join(SAAS, entry.path.replace(/^\//, ""));
  assert.ok(existsSync(diskPath), `Manifest asset missing on disk: ${diskPath}`);
}

const usedHeroVariants = new Set();
const usedThemes = new Set();

function collectImageUrls(obj, out = new Set()) {
  if (!obj || typeof obj !== "object") return out;
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string" && (k === "image" || k === "hero") && v.trim()) {
      out.add(v.trim());
    } else if (typeof v === "object") {
      collectImageUrls(v, out);
    }
  }
  return out;
}

for (const sp of specs) {
  assert.equal(sp.doc.sections.length, 12, `${sp.key} must have exactly 12 sections`);
  assert.equal(sp.doc.sections[0].group, "header", `${sp.key} section 1 must be header`);
  assert.equal(sp.doc.sections[1].group, "hero", `${sp.key} section 2 must be hero`);
  assert.equal(sp.doc.sections[11].group, "footer", `${sp.key} section 12 must be footer`);
  assert.equal(sp.doc.sections[1].variant, sp.heroVar, `${sp.key} hero variant mismatch`);
  assert.equal(sp.doc.themeId, sp.theme, `${sp.key} themeId mismatch`);
  assert.deepEqual(Object.keys(sp.doc.locales), sp.locales, `${sp.key} locales mismatch`);
  assert.ok(existsSync(join(SAAS, "demos/glp", sp.html)), `Missing standalone HTML preview: ${sp.html}`);
  usedHeroVariants.add(sp.doc.sections[1].variant);
  usedThemes.add(sp.doc.themeId);

  // Verify every image used in this demo is local, exists on disk, and is listed in asset-rights-manifest.json
  const imgs = collectImageUrls(sp.doc);
  assert.ok(imgs.size >= 3, `${sp.key} must contain curated local imagery`);
  for (const url of imgs) {
    assert.equal(/^https?:\/\//i.test(url), false, `${sp.key} must NOT use external hotlink: ${url}`);
    assert.ok(manifestPaths.has(url), `${sp.key} image missing from asset-rights-manifest.json: ${url}`);
  }
}
assert.equal(usedHeroVariants.size, 3, "All 3 demos must have genuinely distinct Hero layout variants");
assert.equal(usedThemes.size, 3, "All 3 demos must have genuinely distinct Theme token packs");

// 4. Test Engine state transitions: Theme Inheritance, Section Override Protection, Hide/Show without Data Loss, Locale Switch
const mockMount = {
  innerHTML: "",
  querySelectorAll: () => [],
  querySelector: () => null,
};
const eng = new GlpPageEngine(LP03, mockMount);
assert.equal(eng.locale, "ko");
assert.equal(eng.themeId, "lp03-seoul-minimal");

// 4A. Hide section 'sec-story' in 'ko' only -> content preserved & still visible in 'vi'
const originalKoStory = eng.getResolvedContent(eng.doc.sections.find(s => s.id === "sec-story")).heading;
eng.toggleSectionVisible("sec-story", true);
assert.equal(eng.isSectionHidden(eng.doc.sections.find(s => s.id === "sec-story")), true);
eng.setLocale("vi");
assert.equal(eng.isSectionHidden(eng.doc.sections.find(s => s.id === "sec-story")), false, "Hiding in KO must not hide in VI");
eng.setLocale("ko");
assert.equal(eng.getResolvedContent(eng.doc.sections.find(s => s.id === "sec-story")).heading, originalKoStory, "Hiding section must NEVER delete its content");

// 4B. Insert Pricing from Section Library into LP03 Seoul Minimal -> inherits Seoul Minimal theme (empty styleOverrides)
assert.ok(LIBRARY_SNIPPETS["pricing-reusable"]);
eng.insertSectionFromLibrary("pricing-reusable");
const insertedPricing = eng.doc.sections.find(s => s.id === "sec-lib-pricing-demo");
assert.ok(insertedPricing, "Pricing section inserted cleanly");
assert.equal(Object.keys(insertedPricing.styleOverrides || {}).length, 0, "Inserted section must inherit active theme without hardcoded foreign theme styles");
assert.ok(mockMount.innerHTML.includes("패키지 구성"), "Inserted section resolves Korean locale content automatically");

// 4C. Custom Section Override preserved across theme switch & restored cleanly
eng.setSectionStyleOverride("sec-collection", { bg: "#fff4e6", accent: "#b45309" });
eng.setTheme("lp08-london-pro");
assert.equal(eng.doc.sections.find(s => s.id === "sec-collection").styleOverrides.bg, "#fff4e6", "Theme switch must NEVER clobber explicit section override");
eng.restoreSection("sec-collection");
assert.equal(Object.keys(eng.doc.sections.find(s => s.id === "sec-collection").styleOverrides || {}).length, 0, "Restore must reset section override cleanly");

console.log("PASS: ALL SPEC-GLP-ML-V1.1 P0 UNIT, ASSET-RIGHTS, THEME-INHERITANCE & MULTILINGUAL STATE TESTS PASSED");

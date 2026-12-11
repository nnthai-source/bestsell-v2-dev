import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

const ROOT = resolve(process.argv[2] || process.cwd());
const { bundleWorker } = await import(pathToFileURL(join(ROOT, "scripts/bundle-worker.mjs")));

const tmp = mkdtempSync(join(tmpdir(), "bestsell-r1d-bundler-test-"));

async function expectBundleFail(label, files, expectedMsgPart) {
  const dir = mkdtempSync(join(tmp, label + "-"));
  for (const [k, v] of Object.entries(files)) {
    writeFileSync(join(dir, k), v, "utf8");
  }
  const outPath = join(dir, "out.js");
  let caught = null;
  try {
    await bundleWorker(join(dir, "index.js"), outPath);
  } catch (err) {
    caught = err;
  }
  assert.ok(caught, `[${label}] bundler MUST reject invalid/unsupported input`);
  assert.equal(existsSync(outPath), false, `[${label}] bundler MUST NOT write artifact on error`);
  if (expectedMsgPart) {
    assert.ok(
      caught.message.includes(expectedMsgPart),
      `[${label}] expected error containing ${JSON.stringify(expectedMsgPart)}, got: ${caught.message}`
    );
  }
}

try {
  // =========================================================================
  // 1. WARNING-C1: Regex literals after control-statement `)` & nested parens
  // =========================================================================
  {
    const dir = mkdtempSync(join(tmp, "warn-c1-regex-"));
    writeFileSync(
      join(dir, "regex-cases.js"),
      [
        "export function testControlRegex(s, a, b) {",
        "  let hits = 0;",
        "  if (s) /['\"]/.test(s) && (hits += 1);",
        "  if (a > 0 && (a / b) > 0) /['\"{}]/.test(s) && (hits += 2);",
        "  while (false) /['\"]/.test(s);",
        "  for (let i = 0; i < 1; i++) /['\"]/.test(s) && (hits += 4);",
        "  const ratio = (a + b) / (b + 1);",
        "  return { hits, ratio };",
        "}",
        "export const AFTER_CONTROL_REGEX = 'OK_AFTER_REGEX';",
      ].join("\n") + "\n",
      "utf8"
    );
    writeFileSync(
      join(dir, "index.js"),
      [
        "import { testControlRegex, AFTER_CONTROL_REGEX } from './regex-cases.js';",
        "export default {",
        "  async fetch() {",
        "    const r = testControlRegex(\"'\", 4, 2);",
        "    return new Response(JSON.stringify({ ...r, marker: AFTER_CONTROL_REGEX }));",
        "  },",
        "};",
      ].join("\n") + "\n",
      "utf8"
    );
    const outPath = join(dir, "out.js");
    await bundleWorker(join(dir, "index.js"), outPath);
    const mod = await import(pathToFileURL(outPath));
    const body = JSON.parse(await (await mod.default.fetch()).text());
    assert.equal(body.marker, "OK_AFTER_REGEX", "WARNING-C1: export after control-header regex must be parsed");
    assert.equal(body.hits, 7, "WARNING-C1: all control-header regex expressions must execute intact");
    assert.equal(body.ratio, 2, "WARNING-C1: division after expression `)` must remain division");
  }

  // =========================================================================
  // 2. WARNING-C2: Non-executing syntax validation during build
  // =========================================================================
  {
    const dir = mkdtempSync(join(tmp, "warn-c2-no-exec-"));
    writeFileSync(
      join(dir, "side-effect-probe.js"),
      [
        "globalThis.__R1D_TOP_LEVEL_EXECUTED__ = true;",
        "throw new Error('TOP_LEVEL_MUST_NOT_EXECUTE_DURING_BUNDLE');",
        "export function ping() { return 'pong'; }",
      ].join("\n") + "\n",
      "utf8"
    );
    writeFileSync(
      join(dir, "index.js"),
      [
        "import { ping } from './side-effect-probe.js';",
        "export default { async fetch() { return new Response(ping()); } };",
      ].join("\n") + "\n",
      "utf8"
    );
    delete globalThis.__R1D_TOP_LEVEL_EXECUTED__;
    const outPath = join(dir, "out.js");
    await bundleWorker(join(dir, "index.js"), outPath);
    assert.equal(
      globalThis.__R1D_TOP_LEVEL_EXECUTED__,
      undefined,
      "WARNING-C2: bundler MUST verify syntax WITHOUT executing top-level module code"
    );
    assert.equal(existsSync(outPath), true);
  }

  // =========================================================================
  // 3. Fail-Closed Negative Matrix (unsupported syntax, collisions, syntax errors)
  // =========================================================================
  await expectBundleFail("default-import", {
    "a.js": "export function f() { return 1; }",
    "index.js": "import a from './a.js'; export default { async fetch() { return new Response(a()); } };",
  }, "UNSUPPORTED_IMPORT_SYNTAX");

  await expectBundleFail("alias-import", {
    "a.js": "export function f() { return 1; }",
    "index.js": "import { f as g } from './a.js'; export default { async fetch() { return new Response(g()); } };",
  }, "UNSUPPORTED_IMPORT_ALIAS");

  await expectBundleFail("side-effect-import", {
    "a.js": "export const x = 1;",
    "index.js": "import './a.js'; export default { async fetch() {} };",
  }, "UNSUPPORTED_IMPORT_SYNTAX");

  await expectBundleFail("namespace-import", {
    "a.js": "export const x = 1;",
    "index.js": "import * as A from './a.js'; export default { async fetch() {} };",
  }, "UNSUPPORTED_IMPORT_SYNTAX");

  await expectBundleFail("bare-package-import", {
    "index.js": "import { readFileSync } from 'node:fs'; export default { async fetch() {} };",
  }, "UNSUPPORTED_IMPORT_SPECIFIER");

  await expectBundleFail("dynamic-import", {
    "index.js": "export default { async fetch() { await import('./x.js'); } };",
  }, "UNSUPPORTED_IMPORT_SYNTAX");

  await expectBundleFail("reexport-star", {
    "a.js": "export const x = 1;",
    "b.js": "export * from './a.js';",
    "index.js": "import { x } from './b.js'; export default { async fetch() {} };",
  }, "UNSUPPORTED_EXPORT_SYNTAX");

  await expectBundleFail("export-list", {
    "a.js": "const x = 1; export { x };",
    "index.js": "import { x } from './a.js'; export default { async fetch() {} };",
  }, "UNSUPPORTED_EXPORT_SYNTAX");

  await expectBundleFail("export-let", {
    "a.js": "export let x = 1;",
    "index.js": "import { x } from './a.js'; export default { async fetch() {} };",
  }, "UNSUPPORTED_EXPORT_SYNTAX");

  await expectBundleFail("missing-export", {
    "a.js": "export function f() { return 1; }",
    "index.js": "import { nope } from './a.js'; export default { async fetch() {} };",
  }, "MISSING_EXPORT");

  await expectBundleFail("circular-import", {
    "a.js": "import { b } from './b.js'; export function a() { return b(); }",
    "b.js": "import { a } from './a.js'; export function b() { return a(); }",
    "index.js": "import { a } from './a.js'; export default { async fetch() {} };",
  }, "CIRCULAR_IMPORT_DETECTED");

  await expectBundleFail("duplicate-exported-symbol", {
    "a.js": "export function dup() { return 1; }",
    "b.js": "export function dup() { return 2; }",
    "index.js": "import { dup } from './a.js'; import { dup } from './b.js'; export default { async fetch() {} };",
  }, "DUPLICATE_SYMBOL_COLLISION");

  await expectBundleFail("private-const-collision-no-exec", {
    "a.js": "const SECRET = 1; export function fa() { return SECRET; }",
    "b.js": "const SECRET = 2; export function fb() { return SECRET; }",
    "index.js": "import { fa } from './a.js'; import { fb } from './b.js'; export default { async fetch() { return new Response(fa() + fb()); } };",
  }, "BUNDLE_SYNTAX_CHECK_FAILED");

  await expectBundleFail("private-fn-collision-no-exec", {
    "a.js": "function helper() { return 1; } export function fa() { return helper(); }",
    "b.js": "function helper() { return 2; } export function fb() { return helper(); }",
    "index.js": "import { fa } from './a.js'; import { fb } from './b.js'; export default { async fetch() { return new Response(fa() + fb()); } };",
  }, "BUNDLE_SYNTAX_CHECK_FAILED");

  await expectBundleFail("unbalanced-brace-lexer", {
    "a.js": "export function broken() { return 1; ",
    "index.js": "import { broken } from './a.js'; export default { async fetch() {} };",
  }, "LEXER_UNBALANCED_SYNTAX");

  // =========================================================================
  // 4. String / Template Literal / Comment Preservation
  // =========================================================================
  {
    const dir = mkdtempSync(join(tmp, "str-preserve-"));
    writeFileSync(
      join(dir, "u.js"),
      "export function msg() { /* export const fake = 1; */ const s = \"import { x } from './nope.js'\"; return `${s} export default 1`; }\n",
      "utf8"
    );
    writeFileSync(
      join(dir, "index.js"),
      "import { msg } from './u.js'; export default { async fetch() { return new Response(msg()); } };\n",
      "utf8"
    );
    const outPath = join(dir, "out.js");
    await bundleWorker(join(dir, "index.js"), outPath);
    const mod = await import(pathToFileURL(outPath));
    assert.equal(await (await mod.default.fetch()).text(), "import { x } from './nope.js' export default 1");
  }

  // =========================================================================
  // 5. Real R1-C Worker Multi-File vs Single-File Artifact Equivalence
  // =========================================================================
  {
    const bundleOut = join(tmp, "dist-server-index.js");
    const res = await bundleWorker(join(ROOT, "worker/index.js"), bundleOut);
    assert.deepEqual([...res.modules].sort(), [
      "worker/index.js", "worker/security/headers.js", "worker/shared/billing-reconciliation.js",
      "worker/shared/commerce-catalog.js", "worker/shared/crypto.js", "worker/shared/http.js",
      "worker/shared/idempotency.js", "worker/shared/plan-catalog.js", "worker/shared/tenant-payment.js", "worker/shared/utils.js"
    ]);
    const srcWorker = (await import(pathToFileURL(join(ROOT, "worker/index.js")))).default;
    const distWorker = (await import(pathToFileURL(bundleOut))).default;

    const mkEnv = () => {
      const db = new DatabaseSync(":memory:");
      db.exec("PRAGMA foreign_keys = ON;");
      const j = JSON.parse(readFileSync(join(ROOT, "drizzle/meta/_journal.json"), "utf8"));
      for (const { tag } of j.entries) db.exec(readFileSync(join(ROOT, "drizzle", tag + ".sql"), "utf8"));
      return {
        DB: {
          prepare(sql) {
            return {
              bind(...a) {
                const s = db.prepare(sql);
                return {
                  first: async () => s.get(...a) ?? null,
                  all: async () => ({ results: s.all(...a) }),
                  run: async () => s.run(...a),
                };
              },
            };
          },
        },
        ASSETS: {
          async fetch() {
            return new Response("<!doctype html><html lang=\"vi\"><body>ok</body></html>", {
              status: 200,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            });
          },
        },
        CSP_MODE: "report-only",
      };
    };
    const e1 = mkEnv();
    const e2 = mkEnv();
    for (const url of [
      "https://bestsell.vn/api/auth/me",
      "https://bestsell.vn/api/glp/pages",
      "https://bestsell.vn/bds",
      "https://bestsell.vn/saas-ui/platform-admin.html",
      "https://bestsell.vn/saas-ui/demos/glp/lp01-vietnam-commerce.html",
    ]) {
      const r1 = await srcWorker.fetch(new Request(url), e1, {});
      const r2 = await distWorker.fetch(new Request(url), e2, {});
      assert.equal(r1.status, r2.status);
      for (const h of ["X-Frame-Options", "X-Content-Type-Options", "Content-Security-Policy-Report-Only"]) {
        assert.equal(r1.headers.get(h), r2.headers.get(h));
      }
      assert.equal(await r1.text(), await r2.text());
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

console.log("PASS: ALL R1-D BUNDLER HARDENING TESTS (WARNING-C1 REGEX LEXER, WARNING-C2 NO-EXEC SYNTAX CHECK, FAIL-CLOSED MATRIX & ARTIFACT EQUIVALENCE) PASSED");

/**
 * Zero-dependency deterministic ESM bundler for BestSell V2 Cloudflare Worker (Build B1).
 *
 * Uses a lexical JavaScript scanner (tracking strings, template literals with nested ${...},
 * comments, regex literals, and brace depth) so string/template/comment contents are NEVER
 * modified. Fails closed with an explicit error on any unsupported import/export syntax,
 * missing export, duplicate top-level export, or circular dependency.
 *
 * Supported syntax:
 *  - Named relative imports:  import { a, b } from "./rel/module.js";
 *  - Named exports (deps):    export function fn(...) / export async function fn(...) / export const NAME = ...
 *  - Default export (entry):  export default { ... };
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const ENTRY_PATH = resolve(process.argv[2] || resolve(PROJECT_ROOT, "worker/index.js"));
const OUT_PATH = resolve(process.argv[3] || resolve(PROJECT_ROOT, "dist/server/index.js"));

const IDENT_START = /[A-Za-z_$]/;
const IDENT_CHAR = /[A-Za-z0-9_$]/;
const REGEX_PREV_KEYWORDS = new Set([
  "return", "case", "throw", "in", "of", "typeof", "void", "delete", "new", "yield", "await", "else", "do",
]);
const CONTROL_PAREN_KEYWORDS = new Set(["if", "while", "for", "with"]);

/**
 * Lexically scan JavaScript source to locate top-level `import` and `export` keywords
 * ONLY in real code at braceDepth === 0 (never inside strings, templates, comments, or regexes).
 * Tracks control-statement `(...)` headers so regex literals immediately after `if (...)` /
 * `while (...)` / `for (...)` / `with (...)` are parsed accurately while expression `(a+b) / c`
 * remains division. Fails closed on unterminated literals or unbalanced delimiters.
 */
function scanTopLevelModuleDirectives(source, fileLabel) {
  const n = source.length;
  let i = 0;
  let braceDepth = 0;
  let parenDepth = 0;
  let bracketDepth = 0;
  const parenKindStack = [];
  const templateBraceStack = [];
  let prevTokenKind = "punct"; // "ident" | "number" | "punct" | "close" | "control_close"
  let prevIdent = "";
  const directives = [];

  const canStartRegex = () => {
    if (prevTokenKind === "punct" || prevTokenKind === "control_close") return true;
    if (prevTokenKind === "ident" && REGEX_PREV_KEYWORDS.has(prevIdent)) return true;
    return false;
  };

  while (i < n) {
    const ch = source[i];
    const next = i + 1 < n ? source[i + 1] : "";

    // Whitespace
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") {
      i++;
      continue;
    }

    // Line comment
    if (ch === "/" && next === "/") {
      i += 2;
      while (i < n && source[i] !== "\n") i++;
      continue;
    }

    // Block comment
    if (ch === "/" && next === "*") {
      i += 2;
      let closed = false;
      while (i + 1 < n) {
        if (source[i] === "*" && source[i + 1] === "/") {
          i += 2;
          closed = true;
          break;
        }
        i++;
      }
      if (!closed) {
        throw new Error(`[bundle-worker] LEXER_UNTERMINATED_COMMENT in ${fileLabel}`);
      }
      continue;
    }

    // Single or double quoted string
    if (ch === "'" || ch === '"') {
      const quote = ch;
      i++;
      let closed = false;
      while (i < n) {
        if (source[i] === "\\") { i += 2; continue; }
        if (source[i] === quote) { i++; closed = true; break; }
        if (source[i] === "\n") break;
        i++;
      }
      if (!closed) {
        throw new Error(`[bundle-worker] LEXER_UNTERMINATED_STRING in ${fileLabel}`);
      }
      prevTokenKind = "close";
      prevIdent = "";
      continue;
    }

    // Template literal
    if (ch === "`") {
      i++;
      let closedOrExpr = false;
      while (i < n) {
        if (source[i] === "\\") { i += 2; continue; }
        if (source[i] === "`") { i++; closedOrExpr = true; break; }
        if (source[i] === "$" && source[i + 1] === "{") {
          templateBraceStack.push(braceDepth);
          braceDepth++;
          i += 2;
          prevTokenKind = "punct";
          prevIdent = "";
          closedOrExpr = true;
          break;
        }
        i++;
      }
      if (!closedOrExpr) {
        throw new Error(`[bundle-worker] LEXER_UNTERMINATED_TEMPLATE in ${fileLabel}`);
      }
      if (templateBraceStack.length === 0 || source[i - 1] === "`") {
        prevTokenKind = "close";
        prevIdent = "";
      }
      continue;
    }

    // Regex literal
    if (ch === "/" && canStartRegex()) {
      i++;
      let inClass = false;
      let closed = false;
      while (i < n) {
        if (source[i] === "\\") { i += 2; continue; }
        if (source[i] === "[") { inClass = true; i++; continue; }
        if (source[i] === "]") { inClass = false; i++; continue; }
        if (source[i] === "/" && !inClass) {
          i++;
          while (i < n && /[a-z]/i.test(source[i])) i++;
          closed = true;
          break;
        }
        if (source[i] === "\n") break;
        i++;
      }
      if (!closed) {
        throw new Error(`[bundle-worker] LEXER_UNTERMINATED_REGEX in ${fileLabel}`);
      }
      prevTokenKind = "close";
      prevIdent = "";
      continue;
    }

    // Braces / Parens / Brackets
    if (ch === "{") { braceDepth++; i++; prevTokenKind = "punct"; prevIdent = ""; continue; }
    if (ch === "}") {
      braceDepth--;
      if (braceDepth < 0) {
        throw new Error(`[bundle-worker] LEXER_UNBALANCED_SYNTAX in ${fileLabel}: unexpected '}'`);
      }
      i++;
      if (templateBraceStack.length > 0 && templateBraceStack[templateBraceStack.length - 1] === braceDepth) {
        templateBraceStack.pop();
        let closedOrExpr = false;
        while (i < n) {
          if (source[i] === "\\") { i += 2; continue; }
          if (source[i] === "`") { i++; closedOrExpr = true; break; }
          if (source[i] === "$" && source[i + 1] === "{") {
            templateBraceStack.push(braceDepth);
            braceDepth++;
            i += 2;
            prevTokenKind = "punct";
            prevIdent = "";
            closedOrExpr = true;
            break;
          }
          i++;
        }
        if (!closedOrExpr) {
          throw new Error(`[bundle-worker] LEXER_UNTERMINATED_TEMPLATE in ${fileLabel}`);
        }
        prevTokenKind = "close";
        prevIdent = "";
        continue;
      }
      prevTokenKind = "close";
      prevIdent = "";
      continue;
    }
    if (ch === "(") {
      const isControlHeader = prevTokenKind === "ident" && CONTROL_PAREN_KEYWORDS.has(prevIdent);
      parenKindStack.push(isControlHeader ? "control_header" : "expr");
      parenDepth++;
      i++;
      prevTokenKind = "punct";
      prevIdent = "";
      continue;
    }
    if (ch === ")") {
      parenDepth--;
      if (parenDepth < 0) {
        throw new Error(`[bundle-worker] LEXER_UNBALANCED_SYNTAX in ${fileLabel}: unexpected ')'`);
      }
      const kind = parenKindStack.pop();
      i++;
      prevTokenKind = kind === "control_header" ? "control_close" : "close";
      prevIdent = "";
      continue;
    }
    if (ch === "[") { bracketDepth++; i++; prevTokenKind = "punct"; prevIdent = ""; continue; }
    if (ch === "]") {
      bracketDepth--;
      if (bracketDepth < 0) {
        throw new Error(`[bundle-worker] LEXER_UNBALANCED_SYNTAX in ${fileLabel}: unexpected ']'`);
      }
      i++;
      prevTokenKind = "close";
      prevIdent = "";
      continue;
    }

    // Identifiers / keywords
    if (IDENT_START.test(ch)) {
      const start = i;
      i++;
      while (i < n && IDENT_CHAR.test(source[i])) i++;
      const word = source.slice(start, i);

      // Fail closed if dynamic import() appears anywhere in worker source
      if (word === "import") {
        let k = i;
        while (k < n && /\s/.test(source[k])) k++;
        if (source[k] === "(" || source[k] === ".") {
          throw new Error(`[bundle-worker] UNSUPPORTED_IMPORT_SYNTAX in ${fileLabel}: dynamic import() / import.meta is not supported in worker bundle.`);
        }
      }

      if (braceDepth === 0 && parenDepth === 0 && bracketDepth === 0 && (word === "import" || word === "export")) {
        directives.push({ kind: word, start, afterKeyword: i });
      }
      prevTokenKind = "ident";
      prevIdent = word;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      i++;
      while (i < n && /[0-9a-fA-FxXoObBn._]/.test(source[i])) i++;
      prevTokenKind = "number";
      prevIdent = "";
      continue;
    }

    // Other punctuation
    i++;
    prevTokenKind = "punct";
    prevIdent = "";
  }

  if (braceDepth !== 0 || parenDepth !== 0 || bracketDepth !== 0 || templateBraceStack.length !== 0) {
    throw new Error(
      `[bundle-worker] LEXER_UNBALANCED_SYNTAX in ${fileLabel}: braceDepth=${braceDepth}, parenDepth=${parenDepth}, bracketDepth=${bracketDepth}, openTemplates=${templateBraceStack.length}`
    );
  }

  return directives;
}

function parseModule(filePath, isEntry) {
  const fileLabel = relative(PROJECT_ROOT, filePath).replaceAll("\\", "/");
  const source = readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const directives = scanTopLevelModuleDirectives(source, fileLabel);

  const imports = [];
  const exportedNames = new Set();
  const edits = []; // { start, end, replacement }
  let hasDefaultExport = false;

  for (const dir of directives) {
    if (dir.kind === "import") {
      // Strictly match ONLY: import { a, b } from "./rel.js";
      const rest = source.slice(dir.start);
      const m = /^import\s*\{([^}]*)\}\s*from\s*(["'])([^"']+)\2\s*;?/.exec(rest);
      if (!m) {
        const snippet = rest.slice(0, 80).replace(/\s+/g, " ");
        throw new Error(`[bundle-worker] UNSUPPORTED_IMPORT_SYNTAX in ${fileLabel}: "${snippet}". Only named relative imports \`import { a, b } from "./file.js";\` are supported.`);
      }
      const rawSpecifiers = m[1].split(",").map(s => s.trim()).filter(Boolean);
      const spec = m[3];
      if (!spec.startsWith("./") && !spec.startsWith("../")) {
        throw new Error(`[bundle-worker] UNSUPPORTED_IMPORT_SPECIFIER in ${fileLabel}: "${spec}". Only relative worker modules are allowed.`);
      }
      if (rawSpecifiers.length === 0) {
        throw new Error(`[bundle-worker] EMPTY_IMPORT_LIST in ${fileLabel}: "${m[0]}"`);
      }
      for (const s of rawSpecifiers) {
        if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(s)) {
          throw new Error(`[bundle-worker] UNSUPPORTED_IMPORT_ALIAS in ${fileLabel}: "${s}". Aliased imports (\`as\`) are not supported.`);
        }
      }
      const targetPath = resolve(dirname(filePath), spec);
      imports.push({ spec, targetPath, names: rawSpecifiers });
      edits.push({ start: dir.start, end: dir.start + m[0].length, replacement: "" });
      continue;
    }

    if (dir.kind === "export") {
      const rest = source.slice(dir.start);
      if (/^export\s+default\b/.test(rest)) {
        if (!isEntry) {
          throw new Error(`[bundle-worker] UNSUPPORTED_EXPORT_SYNTAX in ${fileLabel}: \`export default\` is only allowed in entry module worker/index.js.`);
        }
        hasDefaultExport = true;
        continue; // Keep `export default` intact in entry module
      }
      const declMatch = /^export\s+(?:(async\s+function|function|const)\s+([A-Za-z_$][A-Za-z0-9_$]*))\b/.exec(rest);
      if (!declMatch) {
        const snippet = rest.slice(0, 80).replace(/\s+/g, " ");
        throw new Error(`[bundle-worker] UNSUPPORTED_EXPORT_SYNTAX in ${fileLabel}: "${snippet}". Only \`export function\`, \`export async function\`, \`export const\` (and \`export default\` in entry) are supported.`);
      }
      if (isEntry) {
        throw new Error(`[bundle-worker] UNSUPPORTED_ENTRY_EXPORT in ${fileLabel}: named export \`${declMatch[2]}\` is not expected in entry module.`);
      }
      exportedNames.add(declMatch[2]);
      // Strip only the `export ` keyword prefix (keeping exact declaration intact)
      const exportPrefixLen = /^export\s+/.exec(rest)[0].length;
      edits.push({ start: dir.start, end: dir.start + exportPrefixLen, replacement: "" });
    }
  }

  if (isEntry && !hasDefaultExport) {
    throw new Error(`[bundle-worker] MISSING_DEFAULT_EXPORT in ${fileLabel}: entry module must export default { fetch }.`);
  }

  // Apply edits from end to start so offsets stay exact
  edits.sort((a, b) => b.start - a.start);
  let transformed = source;
  for (const e of edits) {
    transformed = transformed.slice(0, e.start) + e.replacement + transformed.slice(e.end);
  }

  return { filePath, fileLabel, imports, exportedNames, body: transformed.trim() };
}

export async function bundleWorker(entryPath = ENTRY_PATH, outPath = OUT_PATH) {
  const modules = new Map();
  const order = [];
  const visiting = new Set();
  const visited = new Set();

  function visit(filePath, isEntry) {
    const abs = resolve(filePath);
    if (visited.has(abs)) return;
    if (visiting.has(abs)) {
      throw new Error(`[bundle-worker] CIRCULAR_IMPORT_DETECTED involving ${relative(PROJECT_ROOT, abs)}`);
    }
    visiting.add(abs);
    const mod = parseModule(abs, isEntry);
    modules.set(abs, mod);
    for (const imp of mod.imports) {
      visit(imp.targetPath, false);
      const targetMod = modules.get(imp.targetPath);
      for (const name of imp.names) {
        if (!targetMod.exportedNames.has(name)) {
          throw new Error(`[bundle-worker] MISSING_EXPORT: "${name}" imported by ${mod.fileLabel} is not exported by ${targetMod.fileLabel}`);
        }
      }
    }
    visiting.delete(abs);
    visited.add(abs);
    order.push(mod);
  }

  visit(entryPath, true);

  // Verify zero duplicate exported symbol names across bundled dependency modules
  const globalExportOwners = new Map();
  for (const mod of order) {
    for (const sym of mod.exportedNames) {
      if (globalExportOwners.has(sym)) {
        throw new Error(`[bundle-worker] DUPLICATE_SYMBOL_COLLISION: "${sym}" exported by both ${globalExportOwners.get(sym)} and ${mod.fileLabel}`);
      }
      globalExportOwners.set(sym, mod.fileLabel);
    }
  }

  const header = [
    "// GENERATED ARTIFACT — DO NOT EDIT DIRECTLY.",
    `// Bundled from ${order.map(m => m.fileLabel).join(", ")} via scripts/bundle-worker.mjs (Build B1).`,
    "",
  ].join("\n");

  const chunks = order.map(m => `// === MODULE: ${m.fileLabel} ===\n${m.body}`);
  const bundled = header + chunks.join("\n\n") + "\n";

  // Verify standalone ESM syntax BEFORE writing output artifact — WITHOUT executing top-level code (WARNING-C2)!
  const verifyDirectives = scanTopLevelModuleDirectives(bundled, "dist/server/index.js");
  if (verifyDirectives.some(d => d.kind === "import")) {
    throw new Error("[bundle-worker] BUNDLE_CONTAINS_RESIDUAL_IMPORT: output must be self-contained with zero top-level imports.");
  }
  const topExports = verifyDirectives.filter(d => d.kind === "export");
  if (topExports.length !== 1 || !/^export\s+default\b/.test(bundled.slice(topExports[0].start))) {
    throw new Error("[bundle-worker] BUNDLE_INVALID_EXPORT: bundled artifact must contain exactly one top-level `export default`.");
  }

  const checkDir = mkdtempSync(join(tmpdir(), "bestsell-bundle-check-"));
  try {
    const tmpVerifyPath = join(checkDir, "verify-bundle.mjs");
    writeFileSync(tmpVerifyPath, bundled, "utf8");
    execFileSync(process.execPath, ["--check", tmpVerifyPath], { stdio: "pipe" });
  } catch (err) {
    const stderr = err?.stderr ? String(err.stderr).trim() : (err instanceof Error ? err.message : "unknown");
    const firstErrLine = stderr.split(/\r?\n/).find(l => /SyntaxError|Error/i.test(l)) || stderr.slice(0, 200);
    throw new Error(`[bundle-worker] BUNDLE_SYNTAX_CHECK_FAILED: ${firstErrLine}`);
  } finally {
    rmSync(checkDir, { recursive: true, force: true });
  }

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, bundled, "utf8");
  return { outPath, modules: order.map(m => m.fileLabel), bytes: Buffer.byteLength(bundled, "utf8") };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = await bundleWorker();
  console.log(`Bundled ${res.modules.length} ESM modules -> ${relative(PROJECT_ROOT, res.outPath)} (${res.bytes} bytes)`);
}

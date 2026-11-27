import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, copyFileSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(process.argv[2] || process.cwd());
const PORT = Number(process.env.PORT || 8103);
const HOST = '127.0.0.1';
const DB_PATH = join(ROOT, 'adr271-anty-8103.sqlite');
const SOURCE_DB = join(ROOT, 'adr271-deal-preview.sqlite');
const SAAS_ROOT = join(ROOT, 'saas-ui');

if (!existsSync(DB_PATH) && existsSync(SOURCE_DB)) {
  copyFileSync(SOURCE_DB, DB_PATH);
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');

// Ensure all migrations 0000..0007 are applied idempotently
const drizzleDir = join(ROOT, 'drizzle');
const journal = JSON.parse(readFileSync(join(drizzleDir, 'meta/_journal.json'), 'utf8'));
const existingTables = new Set(
  db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r => r.name)
);

for (const { tag } of journal.entries) {
  if (tag === '0000_init_staging_orders' && existingTables.has('staging_orders')) continue;
  if (tag === '0001_add_order_fulfillment') {
    const cols = db.prepare("PRAGMA table_info(staging_orders)").all().map(c => c.name);
    if (cols.includes('fulfillment_method')) continue;
  }
  if (tag === '0002_add_studio_pages' && existingTables.has('staging_studio_pages')) continue;
  if (tag === '0003_add_real_estate' && existingTables.has('re_projects')) continue;
  if (tag === '0004_add_project_site_ids') {
    const cols = db.prepare("PRAGMA table_info(re_projects)").all().map(c => c.name);
    if (cols.includes('project_id')) continue;
  }
  if (tag === '0005_add_site_slug_redirects' && existingTables.has('site_slug_redirects')) continue;
  if (tag === '0006_add_deal_engines' && existingTables.has('deals')) continue;
  if (tag === '0007_add_site_domains' && existingTables.has('site_domains')) continue;
  if (tag === '0008_add_media_assets' && existingTables.has('media_assets')) continue;
  if (tag === '0009_add_routing_settings' && existingTables.has('tenant_routing_settings')) continue;
  if (tag === '0010_add_auth_v2_core' && existingTables.has('users')) continue;
  if (tag === '0011_add_auth_v2_p02_mfa_email_change' && existingTables.has('auth_security_tokens')) continue;
  if (tag === '0012_add_tenant_entitlements' && existingTables.has('tenant_entitlements')) continue;
  if (tag === '0013_add_glp_pages_and_versions') {
    const inHist = existingTables.has('schema_migrations') && Boolean(db.prepare("SELECT 1 FROM schema_migrations WHERE tag = ?").get(tag));
    if (inHist || (existingTables.has('glp_pages') && existingTables.has('glp_page_locales') && existingTables.has('glp_page_versions'))) continue;
  }
  if (tag === '0014_add_idempotency_keys' && existingTables.has('idempotency_keys')) continue;
  db.exec(readFileSync(join(drizzleDir, tag + '.sql'), 'utf8'));
  if (tag === '0013_add_glp_pages_and_versions') {
    db.prepare("INSERT OR IGNORE INTO schema_migrations (tag, applied_at) VALUES (?, ?)").run(tag, new Date().toISOString());
  }
}

const worker = (await import(pathToFileURL(join(ROOT, 'worker/index.js')))).default;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const env = {
  DB: {
    prepare(sql) {
      const wrap = (args = []) => {
        const stmt = db.prepare(sql);
        return {
          bind(...nextArgs) { return wrap(nextArgs); },
          _execInBatch: () => stmt.run(...args),
          first: async () => stmt.get(...args) ?? null,
          all: async () => ({ results: stmt.all(...args) }),
          run: async () => stmt.run(...args),
        };
      };
      return wrap([]);
    },
    async batch(stmts) {
      db.exec('BEGIN IMMEDIATE;');
      try {
        const results = [];
        for (const s of stmts) {
          results.push(s._execInBatch ? s._execInBatch() : await s.run());
        }
        db.exec('COMMIT;');
        return results;
      } catch (err) {
        try { db.exec('ROLLBACK;'); } catch {}
        throw err;
      }
    },
  },
  ASSETS: {
    async fetch(req) {
      const u = new URL(req.url);
      let rel = decodeURIComponent(u.pathname);
      if (rel.startsWith('/saas-ui/')) rel = rel.slice('/saas-ui/'.length);
      else if (rel.startsWith('/')) rel = rel.slice(1);
      const target = resolve(SAAS_ROOT, normalize(rel));
      if (!target.startsWith(SAAS_ROOT) || !existsSync(target) || statSync(target).isDirectory()) {
        return new Response('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
      const data = readFileSync(target);
      const ct = MIME[extname(target).toLowerCase()] || 'application/octet-stream';
      return new Response(data, { status: 200, headers: { 'Content-Type': ct, 'Cache-Control': 'no-store' } });
    },
  },
  BESTSELL_OWNER_MOCVI_PASSWORD: process.env.BESTSELL_OWNER_MOCVI_PASSWORD || 'OwnerMocVi!Local8103',
  BESTSELL_OWNER_AURASLEEP_PASSWORD: process.env.BESTSELL_OWNER_AURASLEEP_PASSWORD || 'OwnerAura!Local8103',
  BESTSELL_EDITOR_MOCVI_PASSWORD: process.env.BESTSELL_EDITOR_MOCVI_PASSWORD || 'EditorMocVi!Local8103',
  BESTSELL_SALE1_MOCVI_PASSWORD: process.env.BESTSELL_SALE1_MOCVI_PASSWORD || 'Sale1MocVi!Local8103',
  BESTSELL_SALE2_MOCVI_PASSWORD: process.env.BESTSELL_SALE2_MOCVI_PASSWORD || 'Sale2MocVi!Local8103',
  BESTSELL_SALE1_AURASLEEP_PASSWORD: process.env.BESTSELL_SALE1_AURASLEEP_PASSWORD || 'Sale1Aura!Local8103',
  BESTSELL_PLATFORM_ADMIN_PASSWORD: process.env.BESTSELL_PLATFORM_ADMIN_PASSWORD || 'PlatformAdmin!Local8103',
  ALLOW_LOCAL_TRUSTED_HOST_HEADER: '1',
  ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: '1',
  TRUST_CF_CONNECTING_IP: '0',
  ...(HOST === '127.0.0.1' ? {
    __LOCAL_TEST_DOMAIN_VERIFIER: ({ body }) => ({
      txtMatched: body?.mockTxtMatched === true,
      sslReady: body?.mockSslReady === true,
    }),
    __LOCAL_TEST_TRUSTED_HOST_RESOLVER: (request) => request.headers.get('X-BestSell-Trusted-Host') || '',
  } : {}),
  CSP_MODE: process.env.CSP_MODE || 'report-only',
};

const UNTRUSTED_CLIENT_IP_HEADERS = new Set([
  'cf-connecting-ip',
  'x-forwarded-for',
  'x-real-ip',
  'true-client-ip',
  'forwarded',
]);

const server = http.createServer(async (req, res) => {
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const bodyBuf = chunks.length ? Buffer.concat(chunks) : undefined;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v === undefined) continue;
      if (UNTRUSTED_CLIENT_IP_HEADERS.has(k.toLowerCase())) continue;
      if (Array.isArray(v)) v.forEach(item => headers.append(k, item));
      else headers.set(k, v);
    }
    const rawHost = String(req.headers.host || '').trim().toLowerCase();
    const safeLocalHost = /^(?:localhost|127\.0\.0\.1|[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?\.localhost)(?::\d+)?$/.test(rawHost)
      ? rawHost
      : `${HOST}:${PORT}`;
    const url = `http://${safeLocalHost}${req.url || '/'}`;
    const init = {
      method: req.method,
      headers,
      ...(req.method !== 'GET' && req.method !== 'HEAD' && bodyBuf ? { body: bodyBuf } : {}),
    };
    const peerIp = req.socket?.remoteAddress || '';
    const reqEnv = HOST === '127.0.0.1'
      ? { ...env, __LOCAL_TEST_CLIENT_IP_RESOLVER: () => peerIp }
      : env;
    const response = await worker.fetch(new Request(url, init), reqEnv, {});
    res.statusCode = response.status;
    const setCookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === 'set-cookie') {
        if (setCookies.length) return;
        const localCookieVal = value.replace(/;\s*Secure\b/gi, '');
        const existing = res.getHeader('Set-Cookie');
        const next = existing ? (Array.isArray(existing) ? [...existing, localCookieVal] : [existing, localCookieVal]) : localCookieVal;
        res.setHeader('Set-Cookie', next);
      } else {
        res.setHeader(key, value);
      }
    });
    if (setCookies.length) {
      res.setHeader('Set-Cookie', setCookies.map(c => c.replace(/;\s*Secure\b/gi, '')));
    }
    const outBuf = Buffer.from(await response.arrayBuffer());
    res.end(outBuf);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err) }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`BESTSELL_8103_READY http://${HOST}:${PORT} db=${DB_PATH}`);
});

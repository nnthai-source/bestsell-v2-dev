import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createSqliteD1Adapter } from './sqlite-d1-adapter.mjs';
import worker from '../worker/index.js';

const sha256 = (t) => createHash('sha256').update(t).digest('hex');

const db = new DatabaseSync(':memory:');
const drizzleDir = join(process.cwd(), 'drizzle');
const journal = JSON.parse(readFileSync(join(drizzleDir, 'meta/_journal.json'), 'utf8'));
for (const { tag } of journal.entries) {
  db.exec(readFileSync(join(drizzleDir, `${tag}.sql`), 'utf8'));
}

const now = '2026-11-24T10:00:00.000Z';
const adminToken = 'a'.repeat(64);
const ownerToken = 'b'.repeat(64);

db.prepare(
  "INSERT INTO users (id,email,alias,phone,organization_name,password_hash,platform_role,email_verified_at,mfa_enabled,mfa_secret,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)"
).run('usr-admin', 'admin@example.test', 'Admin', '', 'HQ', 'hash', 'platform_admin', now, 0, null, 'active', now, now);
db.prepare(
  "INSERT INTO users (id,email,alias,phone,organization_name,password_hash,platform_role,email_verified_at,mfa_enabled,mfa_secret,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)"
).run('usr-owner', 'owner@example.test', 'Owner', '', 'Shop', 'hash', 'user', now, 0, null, 'active', now, now);
db.prepare(
  "INSERT INTO store_memberships (id,user_id,store_id,store_name,role,status,invited_by,created_at) VALUES (?,?,?,?,?,?,?,?)"
).run('mem-admin', 'usr-admin', 'bestsell-platform', 'HQ', 'tenant_owner', 'active', 'seed', now);
db.prepare(
  "INSERT INTO store_memberships (id,user_id,store_id,store_name,role,status,invited_by,created_at) VALUES (?,?,?,?,?,?,?,?)"
).run('mem-owner', 'usr-owner', 'mocvi-farm', 'Moc Vi', 'tenant_owner', 'active', 'seed', now);
db.prepare("INSERT INTO staging_sessions VALUES (?,?,?,?,?,?,?,?,?)")
  .run(sha256(adminToken), 'usr-admin', 'admin@example.test', 'Admin', 'platform_admin', 'bestsell-platform', 'HQ', now, '2099-01-01T00:00:00.000Z');
db.prepare("INSERT INTO staging_sessions VALUES (?,?,?,?,?,?,?,?,?)")
  .run(sha256(ownerToken), 'usr-owner', 'owner@example.test', 'Owner', 'tenant_owner', 'mocvi-farm', 'Moc Vi', now, '2099-01-01T00:00:00.000Z');

// Seed 1 RE project + 1 pending custom domain to test fail-closed verification when mock switches are OFF
db.prepare(
  "INSERT INTO re_projects (store_id,slug,draft_json,published_json,updated_at,published_at,project_id,site_id) VALUES (?,?,?,?,?,?,?,?)"
).run('mocvi-farm', 'rel-test-proj', '{"projectName":"Rel"}', '{"projectName":"Rel"}', now, now, '11111111111111111111111111111111', '22222222222222222222222222222222');
db.prepare(
  "INSERT INTO site_domains (domain,site_id,tenant_id,verification_token,dns_status,ssl_status,is_primary,expires_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)"
).run('rel-custom.example.com', '22222222222222222222222222222222', 'mocvi-farm', 'tok-verify-123', 'pending', 'pending', 1, '2099-01-01T00:00:00.000Z', now, now);

const d1 = createSqliteD1Adapter(db);
const origin = 'https://release-check.example';
const adminCookie = `bs_staging_sid=${adminToken}`;
const ownerCookie = `bs_staging_sid=${ownerToken}`;

// ==================== 1. STAGING PROFILE (default local behavior stays working) ====================
{
  const stagingEnv = {
    DB: d1,
    CSP_MODE: 'enforce',
    ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: '1',
    ALLOW_LOCAL_TRUSTED_HOST_HEADER: '1',
    __LOCAL_TEST_DOMAIN_VERIFIER: ({ body }) => ({ txtMatched: body?.mockTxtMatched === true, sslReady: body?.mockSslReady === true }),
  };
  const rOv = await worker.fetch(new Request(`${origin}/api/platform/overview`, { headers: { Cookie: adminCookie } }), stagingEnv);
  assert.equal(rOv.status, 200, 'Staging admin overview works without MFA gate');
  const rPre = await worker.fetch(new Request(`${origin}/api/platform/preflight`, { headers: { Cookie: adminCookie } }), stagingEnv);
  const pre = await rPre.json();
  assert.equal(pre.summary.pass, 2);
  assert.equal(pre.summary.warn, 6);
  assert.equal(pre.summary.fail, 0);
  assert.equal(pre.summary.readyForGoLive, false);
}

// ==================== 2. RELEASE-HARDENED PROFILE (outbox OFF, mock OFF, MFA gate ON, email relay URL checked) ====================
{
  const prodEnvNoMfa = {
    DB: d1,
    CSP_MODE: 'enforce',
    ALLOW_STAGING_EMAIL_OUTBOX: '0',
    ALLOW_LOCAL_MOCK_DOMAIN_VERIFY: '0',
    ALLOW_LOCAL_TRUSTED_HOST_HEADER: '0',
    REQUIRE_PLATFORM_ADMIN_MFA: '1',
    BESTSELL_EMAIL_PROVIDER: 'http_relay',
    BESTSELL_EMAIL_RELAY_URL: 'https://relay.example.com/v1/send',
    ALLOW_PUBLIC_SEO_INDEX: '0',
  };

  // 2a. Outbox disabled -> /api/auth/staging-outbox blocked (403)
  const rOut = await worker.fetch(new Request(`${origin}/api/auth/staging-outbox`, { headers: { Cookie: ownerCookie } }), prodEnvNoMfa);
  assert.equal(rOut.status, 403, 'Staging outbox must be disabled when ALLOW_STAGING_EMAIL_OUTBOX=0');

  // 2b. Mock switches disabled -> client mock fields rejected (403), real verify fails closed (501)
  const rMockFields = await worker.fetch(new Request(`${origin}/api/re-projects/11111111111111111111111111111111/domains/rel-custom.example.com/verify`, {
    method: 'POST',
    headers: { Origin: origin, Cookie: ownerCookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ mockTxtMatched: true, mockSslReady: true }),
  }), prodEnvNoMfa);
  assert.equal(rMockFields.status, 403);
  assert.equal((await rMockFields.json()).code, 'MOCK_VERIFICATION_DISABLED');

  const rNoMock = await worker.fetch(new Request(`${origin}/api/re-projects/11111111111111111111111111111111/domains/rel-custom.example.com/verify`, {
    method: 'POST',
    headers: { Origin: origin, Cookie: ownerCookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  }), prodEnvNoMfa);
  assert.equal(rNoMock.status, 501);
  assert.equal((await rNoMock.json()).code, 'DOMAIN_VERIFICATION_NOT_IMPLEMENTED');

  // 2c. Admin MFA hard gate -> /api/platform/overview blocked (403 ADMIN_MFA_REQUIRED) before TOTP is enabled, while /api/platform/preflight stays readable
  const rOvBlocked = await worker.fetch(new Request(`${origin}/api/platform/overview`, { headers: { Cookie: adminCookie } }), prodEnvNoMfa);
  assert.equal(rOvBlocked.status, 403);
  assert.equal((await rOvBlocked.json()).code, 'ADMIN_MFA_REQUIRED');

  const rPreBeforeMfa = await worker.fetch(new Request(`${origin}/api/platform/preflight`, { headers: { Cookie: adminCookie } }), prodEnvNoMfa);
  assert.equal(rPreBeforeMfa.status, 200);
  const preBefore = await rPreBeforeMfa.json();
  const byId = Object.fromEntries(preBefore.checks.map(c => [c.id, c]));
  assert.equal(byId.staging_outbox_disabled.status, 'pass');
  assert.equal(byId.mock_switches_off.status, 'pass');
  assert.equal(byId.email_provider.status, 'pass');
  assert.equal(byId.email_provider.configurationValid, true);
  assert.equal(byId.email_provider.deliveryVerified, false, 'Must NEVER claim email delivery verified without real delivery');
  assert.equal(byId.admin_totp_mfa.status, 'warn');
  assert.equal(byId.public_seo_index.status, 'warn');
  assert.equal(byId.custom_domain_verification.status, 'warn');
  assert.equal(preBefore.summary.readyForGoLive, false);

  // 2d. Invalid non-HTTPS relay URL -> email_provider MUST fail
  const badRelayEnv = { ...prodEnvNoMfa, BESTSELL_EMAIL_RELAY_URL: 'http://127.0.0.1:9999/send' };
  const rBadRelay = await worker.fetch(new Request(`${origin}/api/platform/preflight`, { headers: { Cookie: adminCookie } }), badRelayEnv);
  const badRelayJson = await rBadRelay.json();
  assert.equal(badRelayJson.checks.find(c => c.id === 'email_provider').status, 'fail');

  // 2e. Enable Admin TOTP MFA + ALLOW_PUBLIC_SEO_INDEX=1 -> Admin overview unlocks (200), coreConfigReady=true, readyForGoLive still honestly false (custom domain not yet integrated)
  db.prepare("UPDATE users SET mfa_enabled = 1, mfa_secret = 'JBSWY3DPEHPK3PXP' WHERE id = 'usr-admin'").run();
  const prodEnvFull = { ...prodEnvNoMfa, ALLOW_PUBLIC_SEO_INDEX: '1' };

  const rOvOk = await worker.fetch(new Request(`${origin}/api/platform/overview`, { headers: { Cookie: adminCookie } }), prodEnvFull);
  assert.equal(rOvOk.status, 200, 'Admin overview must unlock after TOTP MFA is enabled');

  const rPlatOutbox = await worker.fetch(new Request(`${origin}/api/platform/email-outbox`, { headers: { Cookie: adminCookie } }), prodEnvFull);
  const platOutbox = await rPlatOutbox.json();
  assert.equal(platOutbox.stagingOutboxEnabled, false);

  const rPreFull = await worker.fetch(new Request(`${origin}/api/platform/preflight`, { headers: { Cookie: adminCookie } }), prodEnvFull);
  const preFull = await rPreFull.json();
  assert.equal(preFull.summary.pass, 7);
  assert.equal(preFull.summary.warn, 1, 'Only custom_domain_verification should remain warn');
  assert.equal(preFull.summary.fail, 0);
  assert.equal(preFull.summary.readiness.coreConfigReady, true);
  assert.equal(preFull.summary.readiness.mockSwitchesDisabled, true);
  assert.equal(preFull.summary.readiness.emailConfigurationValid, true);
  assert.equal(preFull.summary.readiness.emailDeliveryVerified, false);
  assert.equal(preFull.summary.readiness.realDomainVerificationSupported, false);
  assert.equal(preFull.summary.readyForGoLive, false, 'Must remain false while real custom domain verification is unsupported');
}

console.log('PASS: release preflight profiles (staging default vs hardened outbox/mock/email/MFA/SEO)');

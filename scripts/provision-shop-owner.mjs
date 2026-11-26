#!/usr/bin/env node
/**
 * Provision or update a verified Shop Owner (tenant_owner) account in BestSell SQLite DB.
 * Usage:
 *   node scripts/provision-shop-owner.mjs <email> <password> [displayName] [storeId] [storeName]
 *
 * Example (Thảo Rita):
 *   node scripts/provision-shop-owner.mjs thao.rita@bestsell.vn 'MatKhauManh@2026' 'Thảo Rita' 'thao-rita' 'SDVICO – Thảo Rita'
 */
import { DatabaseSync } from 'node:sqlite';
import { randomUUID, webcrypto } from 'node:crypto';
import { resolve, join } from 'node:path';

const cryptoImpl = globalThis.crypto || webcrypto;
const PBKDF2_ITERATIONS = 100000;

function toHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function hashPasswordPbkdf2(password) {
  const salt = new Uint8Array(16);
  cryptoImpl.getRandomValues(salt);
  const keyMat = await cryptoImpl.subtle.importKey(
    'raw',
    new TextEncoder().encode(String(password)),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await cryptoImpl.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    keyMat,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

const [, , rawEmail, password, displayName = 'Thảo Rita', storeId = 'thao-rita', storeName = 'SDVICO – Thảo Rita'] = process.argv;

if (!rawEmail || !password) {
  console.error('Usage: node scripts/provision-shop-owner.mjs <email> <password> [displayName] [storeId] [storeName]');
  process.exit(1);
}

const email = String(rawEmail).trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Error: Invalid email address.');
  process.exit(1);
}
if (String(password).length < 10) {
  console.error('Error: Password must be at least 10 characters.');
  process.exit(1);
}

const dbPath = resolve(process.env.BESTSELL_DB_PATH || join(process.cwd(), '.bestsell-data', 'bestsell.sqlite'));
const db = new DatabaseSync(dbPath);
const now = new Date().toISOString();
const passwordHash = await hashPasswordPbkdf2(password);

const existing = db.prepare('SELECT id FROM users WHERE lower(email) = ? LIMIT 1').get(email);
let userId;

if (existing) {
  userId = existing.id;
  db.prepare(
    "UPDATE users SET alias = ?, organization_name = ?, password_hash = ?, email_verified_at = COALESCE(email_verified_at, ?), status = 'active', updated_at = ? WHERE id = ?"
  ).run(displayName, storeName, passwordHash, now, now, userId);
  console.log(`Updated existing user: ${email} (id=${userId})`);
} else {
  userId = 'usr-' + randomUUID().replaceAll('-', '').slice(0, 16);
  db.prepare(
    "INSERT INTO users (id, email, alias, phone, organization_name, password_hash, platform_role, email_verified_at, mfa_enabled, status, created_at, updated_at) " +
    "VALUES (?, ?, ?, '', ?, ?, 'user', ?, 0, 'active', ?, ?)"
  ).run(userId, email, displayName, storeName, passwordHash, now, now, now);
  console.log(`Created verified user: ${email} (id=${userId})`);
}

const mem = db.prepare('SELECT id FROM store_memberships WHERE user_id = ? AND store_id = ? LIMIT 1').get(userId, storeId);
if (mem) {
  db.prepare("UPDATE store_memberships SET store_name = ?, role = 'tenant_owner', status = 'active' WHERE id = ?")
    .run(storeName, mem.id);
} else {
  db.prepare(
    "INSERT INTO store_memberships (id, user_id, store_id, store_name, role, status, invited_by, created_at) " +
    "VALUES (?, ?, ?, ?, 'tenant_owner', 'active', 'vps_cli', ?)"
  ).run(randomUUID(), userId, storeId, storeName, now);
}

console.log(`Store membership ready: store_id=${storeId}, role=tenant_owner, status=active`);
try {
  db.prepare("DELETE FROM auth_rate_limits WHERE scope_key LIKE 'login:%'").run();
  console.log('Cleared login rate-limit locks.');
} catch {}
console.log(`DB: ${dbPath}`);

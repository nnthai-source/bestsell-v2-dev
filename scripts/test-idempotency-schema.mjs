import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createSqliteD1Adapter} from './sqlite-d1-adapter.mjs';

const db = new DatabaseSync(':memory:');
const journal = JSON.parse(readFileSync(new URL('../drizzle/meta/_journal.json', import.meta.url)));
for (const {tag} of journal.entries) {
  db.exec(readFileSync(new URL('../drizzle/' + tag + '.sql', import.meta.url), 'utf8'));
}
db.exec(readFileSync(new URL('../drizzle/0014_add_idempotency_keys.sql', import.meta.url), 'utf8'));
const adapter = createSqliteD1Adapter(db);
db.exec('CREATE TABLE test_business (id TEXT PRIMARY KEY, value TEXT NOT NULL)');
const ledger = key => adapter.prepare(
  "INSERT INTO idempotency_keys (scope_key, tenant_id, endpoint, resource_scope, request_hash, resource_type, resource_id, created_at, updated_at, expires_at) " +
  "VALUES (?, 'tenant', 'public:orders', 'store', 'hash', 'order', 'order1', '2026-11-23', '2026-11-23', '2026-11-24')"
).bind(key);
await adapter.batch([ledger('first'), adapter.prepare("INSERT INTO test_business VALUES ('order1', 'ok')")]);
await assert.rejects(adapter.batch([ledger('rollback'), adapter.prepare("INSERT INTO test_business VALUES ('order1', 'duplicate')")]));
assert.equal(await adapter.prepare("SELECT scope_key FROM idempotency_keys WHERE scope_key = 'rollback'").first(), null);
await assert.rejects(adapter.batch([ledger('first'), adapter.prepare("INSERT INTO test_business VALUES ('order2', 'never')")]));
assert.equal(await adapter.prepare("SELECT id FROM test_business WHERE id = 'order2'").first(), null);
const concurrent = await Promise.allSettled([
  adapter.batch([ledger('race'), adapter.prepare("INSERT INTO test_business VALUES ('race-a', 'ok')")]),
  adapter.batch([ledger('race'), adapter.prepare("INSERT INTO test_business VALUES ('race-b', 'ok')")])
]);
assert.equal(concurrent.filter(result => result.status === 'fulfilled').length, 1);
assert.equal((await adapter.prepare("SELECT id FROM test_business WHERE id LIKE 'race-%'").all()).results.length, 1);
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
console.log('PASS: 15 migrations, repeat migration, atomic rollback, duplicate fence, concurrent batch and FK integrity');
db.close();

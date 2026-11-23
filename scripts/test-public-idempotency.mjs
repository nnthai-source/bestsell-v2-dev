import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createSqliteD1Adapter} from './sqlite-d1-adapter.mjs';
const {default: worker} = await import(process.env.AUD004C_TEST_ARTIFACT === '1'
  ? '../dist/server/index.js' : '../worker/index.js');

const db = new DatabaseSync(':memory:');
const journal = JSON.parse(readFileSync(new URL('../drizzle/meta/_journal.json', import.meta.url)));
for (const {tag} of journal.entries) db.exec(readFileSync(new URL('../drizzle/' + tag + '.sql', import.meta.url), 'utf8'));
const projectId = 'a'.repeat(32);
const siteId = 'b'.repeat(32);
const published = JSON.stringify({slug:'qa-project', projectName:'QA', contact:{salesOffice:'QA showroom'}});
db.prepare(
  'INSERT INTO re_projects (store_id, slug, project_id, site_id, draft_json, published_json, updated_at, published_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
).run('mocvi-farm', 'qa-project', projectId, siteId, published, published, '2026-11-23', '2026-11-23');
const env = {DB: createSqliteD1Adapter(db)};
const origin = 'https://staging.example';
const post = (path, body, key) => worker.fetch(new Request(origin + path, {
  method:'POST', headers:{Origin:origin,'Content-Type':'application/json',...(key ? {'Idempotency-Key':key} : {})},
  body:JSON.stringify(body)
}), env);
const count = table => db.prepare('SELECT COUNT(*) AS n FROM ' + table).get().n;
const leadBody = {name:'QA Person',phone:'0901234567'};
for (const suffix of ['leads','bookings']) {
  db.exec('DELETE FROM auth_rate_limits');
  const path = '/api/public/re-projects/mocvi-farm/' + projectId + '/' + suffix;
  const body = {...leadBody, ...(suffix === 'bookings' ? {scheduled_at:'2026-12-01T09:00:00+07:00'} : {})};
  const key = 'same-key-' + suffix;
  const first = await post(path, body, key);
  assert.equal(first.status, 201, await first.clone().text());
  const payload = await first.json();
  const sizes = [count('re_leads'),count('deals'),count('bookings')];
  const phoneBefore = db.prepare("SELECT attempts FROM auth_rate_limits WHERE scope_key LIKE 'pub_re:phone:%'").get().attempts;
  const repeated = await post('/api/public/re-projects/mocvi-farm/qa-project/' + suffix, body, key);
  assert.equal(repeated.status, 201);
  assert.equal(repeated.headers.get('Idempotent-Replayed'), 'true');
  assert.deepEqual(await repeated.json(), payload);
  assert.deepEqual([count('re_leads'),count('deals'),count('bookings')], sizes);
  assert.equal(db.prepare("SELECT attempts FROM auth_rate_limits WHERE scope_key LIKE 'pub_re:phone:%'").get().attempts, phoneBefore);
  assert.equal((await post(path, {...body,name:'Another Person'}, key)).status, 409);
}
db.exec('DELETE FROM auth_rate_limits');
const orderPath = '/api/public/stores/mocvi-farm/orders';
const orderBody = {items:[{sku:'MV-GT-250',qty:1}],fulfillmentMethod:'pickup',pickupPointId:'mocvi-q1'};
const order = await post(orderPath, orderBody, 'order-key-123');
assert.equal(order.status, 201, await order.clone().text());
const before = await order.json();
const repeatOrder = await post(orderPath, orderBody, 'order-key-123');
assert.equal(repeatOrder.status, 201);
assert.deepEqual(await repeatOrder.json(), before);
assert.equal(count('staging_orders'), 1);
db.exec('DELETE FROM auth_rate_limits');
const raceStart = count('re_leads');
const racePath = '/api/public/re-projects/mocvi-farm/' + projectId + '/leads';
const simultaneous = await Promise.all([
  post(racePath, leadBody, 'race-lead-key'),
  post(racePath, leadBody, 'race-lead-key')
]);
assert.ok(simultaneous.every(response => response.status === 201));
assert.equal(count('re_leads'), raceStart + 1);
assert.equal((await simultaneous[0].json()).id, (await simultaneous[1].json()).id);
db.exec('DELETE FROM auth_rate_limits');
db.prepare("UPDATE idempotency_keys SET expires_at = '2000-01-01' WHERE resource_type = 'order'").run();
assert.equal((await post(orderPath, orderBody, 'order-key-123')).status, 201);
assert.equal(count('staging_orders'), 2);
db.prepare("DELETE FROM staging_orders WHERE order_code = (SELECT resource_id FROM idempotency_keys WHERE resource_type = 'order')").run();
assert.equal((await post(orderPath, orderBody, 'order-key-123')).status, 409);
assert.equal(count('staging_orders'), 1);
db.exec('DELETE FROM auth_rate_limits');
const beforeFailure = [count('re_leads'),count('deals'),count('bookings'),count('idempotency_keys')];
db.exec("CREATE TRIGGER fail_booking BEFORE INSERT ON bookings BEGIN SELECT RAISE(ABORT, 'test booking failure'); END");
const failed = await post('/api/public/re-projects/mocvi-farm/' + projectId + '/bookings',
  {...leadBody,scheduled_at:'2026-12-01T09:00:00Z'}, 'failed-booking-key');
assert.ok(failed.status >= 500);
assert.deepEqual([count('re_leads'),count('deals'),count('bookings'),count('idempotency_keys')], beforeFailure);
const unkeyedFailure = await post('/api/public/re-projects/mocvi-farm/' + projectId + '/bookings',
  {...leadBody,scheduled_at:'2026-12-01T09:00:00Z'});
assert.ok(unkeyedFailure.status >= 500);
assert.deepEqual([count('re_leads'),count('deals'),count('bookings'),count('idempotency_keys')], beforeFailure);
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
db.prepare(
  'INSERT INTO re_projects (store_id, slug, draft_json, published_json, updated_at, published_at) VALUES (?, ?, ?, ?, ?, ?)'
).run('mocvi-farm', 'legacy-no-id', published, published, '2026-11-23', '2026-11-23');
const missingIdentity = await post('/api/public/re-projects/mocvi-farm/legacy-no-id/leads', leadBody, 'legacy-key');
assert.equal(missingIdentity.status, 503);
assert.equal((await missingIdentity.json()).code, 'PROJECT_IDENTITY_UNAVAILABLE');
console.log('PASS: Orders/Leads/Bookings replay, canonical project scope, phone quota conservation, conflict and atomic booking rollback');
db.close();

import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createSqliteD1Adapter } from './sqlite-d1-adapter.mjs';
import { handleCommerceCatalogApi } from '../worker/shared/commerce-catalog.js';
import worker from '../worker/index.js';

const db = new DatabaseSync(':memory:');
const journal = JSON.parse(readFileSync(new URL('../drizzle/meta/_journal.json', import.meta.url)));
for (const {tag} of journal.entries) {
  db.exec(readFileSync(new URL('../drizzle/' + tag + '.sql', import.meta.url), 'utf8'));
}
const env = {DB: createSqliteD1Adapter(db)};
const origin = 'https://staging.example';
async function catalog(store, path, method = 'GET', body) {
  const url = new URL(path, origin);
  url.searchParams.set('storeId', store);
  const req = new Request(url, {method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
  const response = await handleCommerceCatalogApi(req, env, url, async () => ({store_id:store}));
  assert.ok(response.ok, await response.clone().text());
  return response.json();
}
function order(store, sku) {
  return worker.fetch(new Request(origin + '/api/public/stores/' + store + '/orders', {
    method:'POST', headers:{Origin:origin,'Content-Type':'application/json'},
    body:JSON.stringify({items:[{sku,qty:1}],fulfillmentMethod:'delivery',customerName:'Fixture',customerPhone:'0901234567',deliveryAddress:'123 Fixture street'})
  }), env);
}
const store = 'shophongto';
const variants = [{sku:'QA-30',label:'30 ml',price:300000,stock:3},{sku:'QA-50',label:'50 ml',price:500000,stock:4}];
const product = {id:'qa-two-sizes',name:'QA perfume',sku:'QA-30',price:300000,stock:7,variants,image:'/qa.jpg',category:'QA perfume'};
await catalog(store,'/api/tenant/products','POST',product);
const findProduct = async () => (await catalog(store,'/api/public/catalog')).products.find(row => row.id === product.id);
assert.equal((await findProduct()).image,product.image);
await catalog(store,'/api/tenant/products/'+product.id,'PUT',{...product,image:''});
const saved = await findProduct();
assert.equal(saved.image,'');
assert.deepEqual(saved.images,[]);
assert.deepEqual(saved.variants,variants);
const result = await order(store,'QA-50');
assert.equal(result.status,201,await result.clone().text());
assert.equal(db.prepare('SELECT subtotal_vnd FROM staging_orders').get().subtotal_vnd,500000);
await catalog(store,'/api/tenant/products/'+product.id,'DELETE');
assert.equal(await findProduct(),undefined);
const quoteStore = 'thao-rita';
const quoteProduct = {id:'qa-device',name:'QA quote',sku:'QA-DEVICE',price:0,stock:5,selling_mode:'quote'};
await catalog(quoteStore,'/api/tenant/products','POST',quoteProduct);
await catalog(quoteStore,'/api/public/b2b-quotes','POST',{productId:quoteProduct.id,sku:quoteProduct.sku,name:'Fixture',phone:'0901234567'});
const denied = await order(quoteStore,quoteProduct.sku);
assert.equal(denied.status,400,await denied.clone().text());
assert.match(await denied.text(),/QUOTE_ONLY_PRODUCT/);
assert.equal(db.prepare('SELECT count(*) AS n FROM staging_orders').get().n,1);
assert.equal(db.prepare('SELECT stock FROM tenant_products WHERE id=?').get(quoteProduct.id).stock,5);
assert.equal(db.prepare('SELECT store_id FROM b2b_quote_requests').get().store_id,quoteStore);
console.log('PASS catalog variants, image removal, deletion, quote isolation and order rejection');

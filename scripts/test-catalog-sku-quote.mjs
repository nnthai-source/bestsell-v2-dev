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
// Album changes must be independent of SKU edits and of the media library.
const ownMediaId = 'a'.repeat(32);
const otherMediaId = 'b'.repeat(32);
for (const [id, tenant] of [[ownMediaId, store], [otherMediaId, 'another-shop']]) {
  db.prepare(`INSERT INTO media_assets
    (id,tenant_id,title,mime_type,size_bytes,data_base64,created_by,created_at)
    VALUES (?,?, 'Fixture', 'image/png', 3, 'AAAA', 'qa', '2026-12-01')`).run(id, tenant);
}
const mediaUrl = '/api/public/media/' + ownMediaId;
const cover = '/saas-ui/assets/images/cover.png';
const back = '/saas-ui/assets/images/back.jpg';
const path = '/api/tenant/products/' + product.id;
const attributes = [{key:'Dung tích',value:'30 ml / 50 ml'}];
await catalog(store,path,'PUT',{...product,attributes,images:[cover,mediaUrl,back,cover]});
async function assertAlbum(expected) {
  const row = await findProduct();
  assert.deepEqual(row.images,expected);
  assert.equal(row.image,expected[0] || '');
  assert.deepEqual(row.variants,variants);
  assert.deepEqual(row.attributes,attributes);
  assert.equal(row.stock,7);
}
await assertAlbum([cover,mediaUrl,back]);
await catalog(store,path,'PUT',{images:[mediaUrl,cover,back]});
await assertAlbum([mediaUrl,cover,back]);
await catalog(store,'/api/tenant/products','POST',{...product,attributes,image:mediaUrl});
await assertAlbum([mediaUrl,cover,back]);
await catalog(store,path,'PUT',{...product,attributes,image:undefined});
await assertAlbum([mediaUrl,cover,back]);
await catalog(store,path,'PUT',{images:[cover,back]});
await assertAlbum([cover,back]);
for (const invalid of [[...Array.from({length:9},(_,i)=>'/saas-ui/assets/images/'+i+'.png')],
    ['/api/public/media/'+otherMediaId]]) {
  const url=new URL(path+'?storeId='+store,origin);
  const response=await handleCommerceCatalogApi(new Request(url,{
    method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({images:invalid})
  }),env,url,async()=>({store_id:store}));
  assert.ok(response.status >=400 && response.status <500, 'expected invalid album to be rejected');
  await assertAlbum([cover,back]);
}
await catalog(store,path,'PUT',{images:[]});
await assertAlbum([]);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM media_assets WHERE id=?').get(ownMediaId).n,1);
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

const shirtId = 'qa-color-shirt';
const shirtPath = '/api/tenant/products/' + shirtId;
const redM = {sku:'QA-RED-M', color:'Đỏ', color_hex:'#CC1122', option:'M', image:cover, price:250000, stock:4};
const redL = {...redM, sku:'QA-RED-L', option:'L', stock:0};
const blueM = {...redM, sku:'QA-BLUE-M', color:'Xanh', color_hex:'#2244CC', image:back, stock:3};
const shirt = {id:shirtId, name:'Áo thử', sku:redM.sku, stock:7, price:250000, images:[cover,back], variants:[redM,redL,blueM]};
await catalog(store,'/api/tenant/products','POST',shirt);
const readShirt = async () => (await catalog(store,'/api/public/catalog')).products.find(row => row.id === shirtId);
const initialShirt = await readShirt();
assert.equal(initialShirt.variants[0].label,'Đỏ / M');
assert.equal(initialShirt.variants[2].image,back);
for (const patch of [
  {variants:[redM,{...blueM,sku:redM.sku.toLowerCase()}]},
  {variants:[redM,{...redM,sku:'QA-TWIN',color:' đỏ ',option:' m '}]},
  {variants:[{...redM,color_hex:'invalid'}]},
  {variants:[{...redM,color:''}]},
  {variants:[{...redM,image:'/saas-ui/assets/images/outside.jpg'}]}
]) {
  const url = new URL(shirtPath + '?storeId=' + store,origin);
  const response = await handleCommerceCatalogApi(new Request(url,{method:'PUT',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(patch)
  }),env,url,async()=>({store_id:store}));
  assert.ok(response.status >= 400 && response.status < 500, 'invalid variant edit accepted');
  assert.deepEqual((await readShirt()).variants,initialShirt.variants);
}
await catalog(store,'/api/tenant/inventory/inflow','POST',{sku:blueM.sku,qty:2,unit_cost_vnd:120000,idempotency_key:'qa-blue-m-inflow'});
let current = await readShirt();
assert.deepEqual(current.variants[2],{...initialShirt.variants[2],stock:5});
assert.deepEqual(current.variants.slice(0,2),initialShirt.variants.slice(0,2));
const shirtOrder = await order(store,blueM.sku);
assert.equal(shirtOrder.status,201,await shirtOrder.clone().text());
await catalog(store,shirtPath,'PUT',{images:[back,cover]});
assert.equal((await readShirt()).variants[0].image,cover);
await catalog(store,shirtPath,'PUT',{images:[back]});
current = await readShirt();
assert.ok(current.variants.slice(0,2).every(v=>!v.image));
assert.equal(current.variants[2].image,back);
console.log('PASS color variants, invalid combinations, SKU inflow and album consistency');

async function requestFixture(path, method = 'GET', body, session = {store_id:store}) {
  const url = new URL(path, origin);
  url.searchParams.set('storeId', store);
  return handleCommerceCatalogApi(new Request(url, {method, body:JSON.stringify(body)}), env, url, async () => session);
}
assert.equal((await requestFixture('/api/tenant/catalog','GET',undefined,null)).status,401);
assert.equal((await requestFixture('/api/tenant/catalog','GET',undefined,{store_id:quoteStore})).status,403);
await catalog(store,shirtPath,'PUT',{compare_price:350000});
for (const invalid of [{status:'offline'},{compare_price:-1},{compare_price:250000},{compare_price:1.5}]) {
  assert.equal((await requestFixture(shirtPath,'PUT',invalid)).status,400);
}
const storedShirt = () => db.prepare('SELECT variants_json,images_json,attributes_json,compare_price FROM tenant_products WHERE id=?').get(shirtId);
const beforeVisibility = storedShirt();
for (const status of ['hidden','draft']) {
  await catalog(store,shirtPath,'PUT',{status});
  assert.deepEqual(storedShirt(),beforeVisibility);
  assert.equal(await readShirt(),undefined);
  assert.equal((await catalog(store,'/api/tenant/catalog')).products.find(p=>p.id===shirtId).status,status);
  assert.equal((await order(store,blueM.sku)).status,400);
  for (const path of ['/api/public/b2b-quotes','/api/tenant/b2b-quotes']) {
    assert.equal((await requestFixture(path,'POST',{productId:shirtId,name:'Fixture',phone:'0901234567'})).status,400);
  }
}
await catalog(store,shirtPath,'PUT',{status:'active'});
assert.equal((await readShirt()).compare_price,350000);
assert.equal((await requestFixture('/api/public/b2b-quotes','POST',{productId:quoteProduct.id,name:'Fixture',phone:'0901234567'})).status,400);
await catalog(store,'/api/public/b2b-quotes','POST',{name:'Fixture',phone:'0901234567'});
db.prepare("UPDATE tenant_products SET status='hidden' WHERE store_id=?").run(store);
const publicResponse = await worker.fetch(new Request(origin+'/api/public/catalog?storeId='+store),env);
assert.equal(publicResponse.status,200);
const emptyCatalog = await publicResponse.json();
assert.deepEqual(emptyCatalog.products,[]);
assert.ok(emptyCatalog.categories.every(c=>c.product_count===0));
console.log('PASS Dot 3 visibility, access, prices, empty catalog and transaction guards');

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const context = {console, URL, AbortController, Date, localStorage:{getItem(){return null;},setItem(){}},location:{origin:'http://localhost',search:'',hostname:'localhost'},document:{readyState:'loading',addEventListener(){}}};
context.window=context;
vm.createContext(context);
vm.runInContext(readFileSync('saas-ui/js/customer-model.js','utf8'),context);
vm.runInContext(readFileSync('saas-ui/js/customer-overview.js','utf8'),context);
const M=context.BestSellCustomerModel;
const blocks=[{type:'header',heading:'Vườn An Nhiên'},{type:'hero',heading:'Nông sản cho gia đình',subtitle:'Sản phẩm thu hoạch theo mùa'},{type:'form',heading:'Liên hệ',subtitle:'0901234567'}];
assert.deepEqual(Array.from(M.blueprint(blocks).checks),[true,true,true]);
const seed=[{type:'header',heading:'Thương hiệu khởi tạo bởi AI'},{type:'hero',heading:'Điểm khác biệt theo ngành nghề',subtitle:'Thông tin kết nối trực tiếp vào CRM'}];
assert.equal(M.progress({authenticated:true,selected:true,content:seed,saved:true,preview:false,published:false}).current,2,'Seed content must not finish brand setup');
assert.equal(M.progress({authenticated:false,selected:false,content:[],saved:false,preview:false,published:false}).current,0);
assert.equal(M.progress({authenticated:true,selected:true,content:blocks,saved:true,preview:false,published:false}).current,3);
assert.equal(M.progress({authenticated:true,selected:true,content:blocks,saved:true,preview:true,published:true}).current,5);
assert.equal(M.progress({authenticated:true,selected:true,content:blocks,saved:true,preview:false,published:true}).current,5,'Published site does not regress on a new device without preview marker');
assert.equal(M.fingerprint({...blocks[0],updatedAt:'a'}),M.fingerprint({...blocks[0],updatedAt:'b'}),'Server timestamps do not invalidate content review');
assert.notEqual(M.fingerprint(blocks),M.fingerprint([...blocks,{type:'hero',heading:'Changed'}]));
assert.equal(M.fingerprint({projectName:'QA',secondaryDomain:''}),M.fingerprint({projectName:'QA'}),'Empty optional fields stripped by publish remain equivalent');
assert.notEqual(M.fingerprint({projectName:'QA',secondaryDomain:'example.com'}),M.fingerprint({projectName:'QA'}),'Meaningful domain changes still invalidate publication');

const now=Date.parse('2026-11-23T00:10:00+07:00');
const orders=[
 {createdAt:'2026-11-22T17:01:00Z',status:'COMPLETED',totalVnd:200},
 {createdAt:'2026-11-22T16:59:00Z',status:'COMPLETED',totalVnd:900},
 {createdAt:'2026-11-23T00:05:00+07:00',status:'CANCELLED',totalVnd:300},
 {createdAt:'invalid',status:'NEW_TEST_ORDER',totalVnd:400},
 {createdAt:'2026-11-24T00:00:00+07:00',status:'COMPLETED',totalVnd:800}
];
const stats=M.orderStats(orders,'today',now);
assert.equal(stats.count,2,'Today uses Vietnam midnight and excludes future/invalid dates');
assert.equal(stats.value,200,'Cancelled and out-of-period orders do not inflate completed value');
assert.equal(stats.pending,1,'Pending work uses all server records, not a date filter');

const user={id:'owner-a',storeId:'shop-a',role:'tenant_owner'};
const response=(status,data)=>({status,json:async()=>data});
let calls=[];
context.fetch=async url=>{calls.push(url);return response(401,{authenticated:false});};
const guest=await context.BestSellCustomer.load({metrics:true});
assert.equal(guest.authenticated,false);
assert.equal(calls.length,1,'Guests do not fetch private orders or revisions');

let identityReads=0;
context.fetch=async url=>{
 if(url==='/api/auth/me'){identityReads++;return response(200,{authenticated:true,user:identityReads===1?user:{...user,id:'owner-b',storeId:'shop-b'}});}
 if(url.includes('/draft/'))return response(200,{blocks});
 if(url.includes('/published/'))return response(404,{});
 if(url.includes('/orders'))return response(200,{orders:[{totalVnd:999999}]});
 return response(404,{});
};
const switched=await context.BestSellCustomer.load({metrics:true});
assert.equal(switched.authenticated,false);
assert.equal(switched.changed,true);
assert.equal(switched.orders,undefined,'Delayed shop A data never reaches shop B');

context.fetch=async url=>url==='/api/auth/me'?response(200,{authenticated:true,user}):response(403,{});
const denied=await context.BestSellCustomer.load({metrics:true});
assert.equal(denied.saved,false);
assert.equal(denied.isPublished,false);
assert.equal(denied.orders.status,403);
assert.equal(context.BestSellCustomer.errorLabel(denied.orders),'Không có quyền xem','Denied is distinct from zero orders');
context.fetch=async()=>{throw new TypeError('offline');};
assert.equal((await context.BestSellCustomer.load()).authStatus,0,'Offline does not pretend that login/save succeeded');
// Entering from Overview restores the verified server snapshot, unless the user typed while it was loading.
const runEntry = async (typeDuringLoad) => {
 let resolveLoad, value=blocks, actions=[];
 const frame={URLSearchParams,AbortController,location:{search:'?journey=continue'},addEventListener(){},BestSellCustomerModel:M,
  BestSellCustomer:{load:()=>new Promise(resolve=>{resolveLoad=resolve;}),drawPath(){},readPreview(){return false;}}};
 frame.window=frame;vm.createContext(frame);vm.runInContext(readFileSync('saas-ui/js/publish-journey.js','utf8'),frame);
 frame.BestSellJourney.mount({}, {key:()=> 'home',content:()=>value,ready:()=>true,action:async(action,server)=>{actions.push(action);if(action==='restore')value=server;}});
 if(typeDuringLoad)value=[...blocks,{type:'hero',heading:'User typing'}];
 resolveLoad({authenticated:true,scope:'owner:shop:home',saved:true,content:blocks});
 await new Promise(resolve=>setImmediate(resolve));return actions;
};
assert.deepEqual(await runEntry(false),['restore'],'Overview edit opens server draft without claiming a preview');
assert.deepEqual(await runEntry(true),[],'A delayed draft does not overwrite fresh typing');
console.log('PASS: genuine progress, seed detection, Vietnam dates, totals, guest privacy, tenant-switch race, 403 and offline states');

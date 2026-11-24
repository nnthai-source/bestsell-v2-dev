import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../saas-ui/js/public-write.js', import.meta.url), 'utf8');
const storage = new Map();
const keys = [];
let fail = true;
let finishRequest;
const context = vm.createContext({
  window: {}, crypto, TextEncoder, Response,
  sessionStorage: {getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value)},
  fetch: async (url, options) => {
    keys.push(options.headers['Idempotency-Key']);
    if (fail) throw new Error('Network lost after commit');
    if (finishRequest) await new Promise(resolve => { finishRequest.resolve = resolve; });
    return new Response('{"ok":true}', {status:201});
  }
});
vm.runInContext(source, context);
const send = payload => context.window.BestSellPublicWrite.post('/api/public/test', payload, 'test');
await assert.rejects(send({name:'QA'}));
vm.runInContext(source, context);
fail = false;
assert.equal((await send({name:'QA'})).status, 201);
assert.equal(keys[0], keys[1], 'Retry across reload must retain its key');
await send({name:'QA'});
assert.notEqual(keys[1], keys[2], 'A completed submission allows a new intent');
fail = true;
await assert.rejects(send({name:'QA'}));
await assert.rejects(send({name:'Changed'}));
assert.notEqual(keys[3], keys[4], 'Editing payload must allocate another key');
fail = false;
finishRequest = {};
const pending = send({name:'Concurrent'});
await assert.rejects(send({name:'Concurrent'}), /đang được gửi/);
while (!finishRequest.resolve) await new Promise(resolve => setTimeout(resolve, 1));
finishRequest.resolve();
await pending;
const fallbackStorage = new Map();
const fallbackKeys = [];
let nextCode = 'IDEMPOTENCY_IN_PROGRESS';
const fallback = vm.createContext({
  window:{}, crypto:{getRandomValues: bytes => crypto.getRandomValues(bytes)}, TextEncoder, Response,
  sessionStorage:{
    getItem:key => fallbackStorage.get(key) ?? null,
    setItem:(key,value) => fallbackStorage.set(key,value)
  },
  fetch:async (url, options) => {
    fallbackKeys.push(options.headers['Idempotency-Key']);
    return new Response(JSON.stringify({code:nextCode}), {status:409});
  }
});
vm.runInContext(source, fallback);
const fallbackSend = () => fallback.window.BestSellPublicWrite.post('/api/test', {phone:'private-number'}, 'fallback');
await fallbackSend();
await fallbackSend();
assert.equal(fallbackKeys[0], fallbackKeys[1], 'An in-progress response retains the key');
nextCode = 'IDEMPOTENCY_RESOURCE_MISSING';
await fallbackSend();
await fallbackSend();
assert.notEqual(fallbackKeys[2], fallbackKeys[3], 'A terminal conflict releases the key');
assert.ok(!JSON.stringify([...fallbackStorage]).includes('private-number'));
for (const demo of ['ecommerce','re-master']) {
  const htmlUrl = new URL('../saas-ui/demos/' + demo + '/index.html', import.meta.url);
  const html = readFileSync(htmlUrl, 'utf8');
  let combined = html;
  for (const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = script[1] || '';
    const srcMatch = attrs.match(/\bsrc=["']([^"']+)["']/i);
    if (srcMatch && !/^https?:\/\//i.test(srcMatch[1])) {
      const extCode = readFileSync(new URL(srcMatch[1], htmlUrl), 'utf8');
      new vm.Script(extCode);
      combined += '\n' + extCode;
    } else if (script[2].trim()) {
      new vm.Script(script[2]);
    }
  }
  assert.ok(combined.includes('BestSellPublicWrite.post'));
}
console.log('PASS: lost response/reload retries, fresh intent, changed payload, in-flight lock and integrated HTML syntax');

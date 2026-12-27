// v476: daily puzzle reminders. The game sends the alert sender (cloudflare/crownfall-push.js) its push address, hour and time zone;
// the sender's hourly cron reminds each phone at its hour, once a day, and skips a day once that day's puzzle is solved.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {webcrypto as wc} from 'node:crypto';
const dir = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(dir + '/index.html', 'utf8'), sw = fs.readFileSync(dir + '/sw.js', 'utf8'), toml = fs.readFileSync(dir + '/cloudflare/wrangler.toml', 'utf8');
assert(/const GAME_VERSION = (\d+);/.test(src) && +RegExp.$1 >= 476 && sw.includes("'crownfall-v" + RegExp.$1 + "'"));
assert(/\[\[durable_objects\.bindings\]\]\s*name = "DAILY"\s*class_name = "DailyAlerts"/.test(toml) && /new_sqlite_classes = \["DailyAlerts"\]/.test(toml) && /crons = \["0 \* \* \* \*"\]/.test(toml), 'wrangler.toml: the store and the hourly check');
assert(!/VAPID_PRIVATE\s*=/.test(toml), 'the private key stays a secret');
assert(src.includes("dailyAlertPost('daily-solved', {date:k})") && src.includes("if((q.get('match') || '') === 'daily')") && src.includes("if(d.olMatch === 'daily')"));
// run the real worker code with a throwaway key pair, a fake push service and fake storage
const kp = await wc.subtle.generateKey({name:'ECDSA', namedCurve:'P-256'}, true, ['sign']), jwk = await wc.subtle.exportKey('jwk', kp.privateKey), raw = new Uint8Array(await wc.subtle.exportKey('raw', kp.publicKey));
const b64u = b => Buffer.from(b).toString('base64url');
let code = fs.readFileSync(dir + '/cloudflare/crownfall-push.js', 'utf8').replace("import { DurableObject } from 'cloudflare:workers';", 'class DurableObject { constructor(ctx, env){ this.ctx = ctx; this.env = env; } }')
  .replace(/const VAPID_PUBLIC = '[^']+';/, `const VAPID_PUBLIC = '${b64u(raw)}';`);
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cfw-')), 'w.mjs'); fs.writeFileSync(tmp, code);
const W = await import(tmp), {DailyAlerts} = W;
const ua = await wc.subtle.generateKey({name:'ECDH', namedCurve:'P-256'}, true, ['deriveBits']), uaPub = b64u(new Uint8Array(await wc.subtle.exportKey('raw', ua.publicKey)));
const sub = n => ({endpoint:'https://fcm.googleapis.com/fcm/send/' + n, keys:{p256dh:uaPub, auth:b64u(wc.getRandomValues(new Uint8Array(16)))}});
const store = new Map(), storage = {get:async k => store.get(k), put:async (k, v) => store.set(k, structuredClone(v)), delete:async k => store.delete(k), list:async ({prefix}) => new Map([...store].filter(([k]) => k.startsWith(prefix)))};
const DO = new DailyAlerts({storage}, {}), env = {VAPID_PRIVATE:jwk.d, DAILY:{idFromName:() => 1, get:() => DO}};
const sent = []; globalThis.fetch = async url => { sent.push(url); return {status:url.endsWith('gone') ? 410 : 201}; };
const post = d => W.default.fetch(new Request('https://x/', {method:'POST', body:JSON.stringify(d)}), env);
assert.equal((await post({kind:'daily-set', sub:sub('chi'), hour:9, tz:'America/Chicago', streak:4, solved:'2027-01-03'})).status, 200);
assert.equal((await post({kind:'daily-set', sub:sub('lon'), hour:9, tz:'Europe/London'})).status, 200);
assert.equal((await post({kind:'daily-set', sub:sub('gone'), hour:9, tz:'America/Chicago'})).status, 200);
assert.equal((await post({kind:'daily-set', sub:sub('x'), hour:25, tz:'UTC'})).status, 400);
assert.equal((await post({kind:'daily-set', sub:{endpoint:'https://evil.example.com/x', keys:{p256dh:'a', auth:'b'}}, hour:9, tz:'UTC'})).status, 400, 'only real push services');
const at = t => { Date.now = () => t; sent.length = 0; return DO.run(env.VAPID_PRIVATE); };
await at(Date.UTC(2027, 0, 4, 15, 2)); assert.deepEqual(sent.map(u => u.split('/').pop()).sort(), ['chi', 'gone'], '9 AM in Chicago, not London'); assert.equal(store.size, 2, 'a gone address is dropped');
await at(Date.UTC(2027, 0, 4, 15, 30)); assert.equal(sent.length, 0, 'once a day');
await post({kind:'daily-solved', sub:sub('chi'), date:'2027-01-05', streak:5}); await at(Date.UTC(2027, 0, 5, 15, 2)); assert.equal(sent.length, 0, 'already solved today');
await at(Date.UTC(2027, 0, 5, 9, 2)); assert.deepEqual(sent.map(u => u.split('/').pop()), ['lon'], '9 AM in London');
assert.equal(W.dailyText({streak:5, solved:'2027-01-05', tz:'America/Chicago'}, Date.UTC(2027, 0, 6, 15)), '🔥 5-day streak! Solve today’s puzzle to keep it going.');
assert.equal(W.dailyText({streak:5, solved:'2027-01-02', tz:'America/Chicago'}, Date.UTC(2027, 0, 6, 15)), 'Today’s puzzle is ready: checkmate in 2.', 'a broken streak isn’t mentioned');
await post({kind:'daily-off', sub:sub('lon')}); assert.equal(store.size, 1);
sent.length = 0; assert.equal((await post({kind:'move', sub:sub('friend')})).status, 200); assert.equal(sent.length, 1, 'friend alerts unchanged');
console.log('PASS: v476 daily reminders (right hour per time zone, once a day, skipped after a solve, gone addresses dropped).');

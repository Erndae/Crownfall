// Crownfall "your move" notifications (Cloudflare Worker).
import { DurableObject } from 'cloudflare:workers';
// The game posts {kind, sub, name} after a move: kind is move | rematch | join | end | invite, sub is your friend's push address.
// This signs and encrypts a short, fixed message (Web Push: VAPID + aes128gcm) and hands it to their phone's push service.
const VAPID_PUBLIC = 'BH0XdwqXgH7jd6SdCKXFtMyyMp4uu-NfIG7DBUJO8GrvjmIL9c7Gjw8Lihfqx1DHiguKUFErinM4FCepUseqGuM';
// The private half of the key is a Worker secret named VAPID_PRIVATE (Settings > Variables and Secrets), never in this file.
const SUBJECT = 'https://erndae.github.io/Crownfall/';
const TEXT = {move:'Your friend moved. Your turn!', rematch:'Your friend wants a rematch.', join:'Your friend joined. The match is on!', end:'Your Crown Match is over. Open Crownfall to see the result.', nudge:'Your friend is waiting on your move.'};
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com|wns2-[a-z0-9-]+\.notify\.windows\.com)$/;
const CORS = {'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Methods':'POST, OPTIONS', 'Access-Control-Allow-Headers':'Content-Type'};

const enc = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for(const x of a){ o.set(x, i); i += x.length; } return o; };
async function hmac(key, data){ const k = await crypto.subtle.importKey('raw', key, {name:'HMAC', hash:'SHA-256'}, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, data)); }
async function hkdf(salt, ikm, info, len){ const prk = await hmac(salt, ikm); return (await hmac(prk, cat(info, new Uint8Array([1])))).slice(0, len); }

export async function encrypt(sub, text){
  const ua = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({name:'ECDH', namedCurve:'P-256'}, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, {name:'ECDH', namedCurve:'P-256'}, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH', public:uaKey}, as.privateKey, 256));
  const ikm = await hkdf(auth, shared, cat(enc.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const body = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv:nonce}, key, cat(enc.encode(text), new Uint8Array([2]))));
  const head = new Uint8Array(21); head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = 65;
  return cat(head, asPub, body);
}
export async function vapid(endpoint, priv){
  const pub = unb64u(VAPID_PUBLIC);
  const key = await crypto.subtle.importKey('jwk', {kty:'EC', crv:'P-256', d:priv, x:b64u(pub.slice(1, 33)), y:b64u(pub.slice(33, 65)), ext:true}, {name:'ECDSA', namedCurve:'P-256'}, false, ['sign']);
  const h = b64u(enc.encode(JSON.stringify({typ:'JWT', alg:'ES256'})));
  const c = b64u(enc.encode(JSON.stringify({aud:new URL(endpoint).origin, exp:Math.floor(Date.now() / 1000) + 12 * 3600, sub:SUBJECT})));
  const sig = await crypto.subtle.sign({name:'ECDSA', hash:'SHA-256'}, key, enc.encode(h + '.' + c));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${VAPID_PUBLIC}`;
}
/* v474 DAILY PUZZLE REMINDERS: a phone that turns them on posts {kind:'daily-set', sub, hour, tz, streak, solved}; a solve posts
   {kind:'daily-solved', sub, date, streak}; turning off posts {kind:'daily-off', sub}. They're kept in one Durable Object (DAILY).
   Every hour (the cron in wrangler.toml) it reminds each phone whose chosen hour it is where they are, once a day, unless they
   already solved today's puzzle. Push addresses the push service says are gone, and phones unseen for 60 days, are dropped. */
const sha = async t => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t))), b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
const local = (t, tz) => { try{ const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone:tz, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', hourCycle:'h23'}).formatToParts(new Date(t)).map(x => [x.type, x.value]));
  return {date:`${p.year}-${p.month}-${p.day}`, hour:+p.hour % 24}; }catch(e){ return null; } };
export function dailyText(e, now){ const y = local(now - 864e5, e.tz);
  return e.streak > 0 && y && e.solved === y.date ? `🔥 ${e.streak}-day streak! Solve today’s puzzle to keep it going.` : 'Today’s puzzle is ready: checkmate in 2.'; }
export function dailyDue(e, now){ const l = local(now, e.tz); return !!(l && l.hour === e.hour && e.solved !== l.date && e.sent !== l.date) && l.date; }
export class DailyAlerts extends DurableObject {
  async set(key, v){ const old = (await this.ctx.storage.get(key)) || {}; await this.ctx.storage.put(key, {...old, ...v, at:Date.now()}); }
  async off(key){ await this.ctx.storage.delete(key); }
  async run(priv){ const now = Date.now(), all = await this.ctx.storage.list({prefix:'d:'}); let sent = 0;
    for(const [k, e] of all){
      if(now - (e.at || 0) > 60 * 864e5){ await this.ctx.storage.delete(k); continue; }
      const day = dailyDue(e, now); if(!day) continue;
      const r = await send(e.sub, dailyText(e, now), 'crownfall-daily', priv, 'normal').catch(() => null);
      if(r && r.gone) await this.ctx.storage.delete(k); else { e.sent = day; await this.ctx.storage.put(k, e); sent++; } }
    return sent; }
}
const okSub = sub => { if(!sub || typeof sub.endpoint !== 'string' || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return false;
  try{ const u = new URL(sub.endpoint); return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname); }catch(e){ return false; } };
async function send(sub, text, tag, priv, urgency){
  const r = await fetch(sub.endpoint, {method:'POST', headers:{Authorization:await vapid(sub.endpoint, priv), 'Content-Encoding':'aes128gcm', 'Content-Type':'application/octet-stream', TTL:'3600', Urgency:urgency || 'high'},
    body:await encrypt(sub, JSON.stringify({title:'Crownfall', body:text, tag}))});
  return {status:r.status, gone:r.status === 404 || r.status === 410};
}
async function daily(d, env){
  if(!env || !env.DAILY) return new Response('daily reminders are not set up', {status:500, headers:CORS});
  if(!okSub(d.sub)) return new Response('bad request', {status:400, headers:CORS});
  const stub = env.DAILY.get(env.DAILY.idFromName('all')), key = 'd:' + await sha(d.sub.endpoint);
  if(d.kind === 'daily-off') await stub.off(key);
  else { const v = {sub:{endpoint:d.sub.endpoint, keys:{p256dh:String(d.sub.keys.p256dh), auth:String(d.sub.keys.auth)}}, streak:Math.max(0, Math.min(9999, +d.streak || 0))};
    if(/^\d{4}-\d{2}-\d{2}$/.test(d.solved || d.date || '')) v.solved = d.solved || d.date;
    if(d.kind === 'daily-set'){ const h = +d.hour; if(!(h >= 0 && h <= 23) || !local(Date.now(), String(d.tz || ''))) return new Response('bad time', {status:400, headers:CORS}); v.hour = Math.floor(h); v.tz = String(d.tz); }
    await stub.set(key, v); }
  return new Response('{"ok":true}', {status:200, headers:{...CORS, 'Content-Type':'application/json'}});
}
export default {
  async scheduled(ev, env, ctx){ if(env && env.DAILY && env.VAPID_PRIVATE) ctx.waitUntil(env.DAILY.get(env.DAILY.idFromName('all')).run(env.VAPID_PRIVATE)); },
  async fetch(req, env){
    if(req.method === 'OPTIONS') return new Response(null, {headers:CORS});
    if(req.method === 'GET') return new Response(`Crownfall notifications are on.${env && env.DAILY ? ' Daily puzzle reminders are on.' : ''}`, {headers:CORS});
    if(req.method !== 'POST') return new Response('no', {status:405, headers:CORS});
    let d; try{ d = await req.json(); }catch(e){ return new Response('bad json', {status:400, headers:CORS}); }
    if(d && /^daily-(set|solved|off)$/.test(d.kind)) return daily(d, env);
    const who = String((d && d.name) || '').replace(/[^\p{L}\p{N} '._-]/gu, '').trim().slice(0, 16) || 'A friend';
    const sub = d && d.sub, text = d && d.kind === 'invite' ? `${who} challenged you to a Crown Match.` : TEXT[d && d.kind];   // a friend's challenge names them
    if(!text || !sub || typeof sub.endpoint !== 'string' || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return new Response('bad request', {status:400, headers:CORS});
    let u; try{ u = new URL(sub.endpoint); }catch(e){ return new Response('bad endpoint', {status:400, headers:CORS}); }
    if(u.protocol !== 'https:' || !PUSH_HOSTS.test(u.hostname)) return new Response('not a push service', {status:400, headers:CORS});
    const tag = typeof d.tag === 'string' ? d.tag.slice(0, 40) : 'crownfall-turn';
    if(!env || !env.VAPID_PRIVATE) return new Response('VAPID_PRIVATE secret is missing', {status:500, headers:CORS});
    const r = await send(sub, text, tag, env.VAPID_PRIVATE);
    return new Response(JSON.stringify(r), {status:200, headers:{...CORS, 'Content-Type':'application/json'}});
  }
};

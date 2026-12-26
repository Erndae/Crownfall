// Crownfall "your move" notifications (Cloudflare Worker).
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
export default {
  async fetch(req, env){
    if(req.method === 'OPTIONS') return new Response(null, {headers:CORS});
    if(req.method === 'GET') return new Response('Crownfall notifications are on.', {headers:CORS});
    if(req.method !== 'POST') return new Response('no', {status:405, headers:CORS});
    let d; try{ d = await req.json(); }catch(e){ return new Response('bad json', {status:400, headers:CORS}); }
    const who = String((d && d.name) || '').replace(/[^\p{L}\p{N} '._-]/gu, '').trim().slice(0, 16) || 'A friend';
    const sub = d && d.sub, text = d && d.kind === 'invite' ? `${who} challenged you to a Crown Match.` : TEXT[d && d.kind];   // a friend's challenge names them
    if(!text || !sub || typeof sub.endpoint !== 'string' || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return new Response('bad request', {status:400, headers:CORS});
    let u; try{ u = new URL(sub.endpoint); }catch(e){ return new Response('bad endpoint', {status:400, headers:CORS}); }
    if(u.protocol !== 'https:' || !PUSH_HOSTS.test(u.hostname)) return new Response('not a push service', {status:400, headers:CORS});
    const tag = typeof d.tag === 'string' ? d.tag.slice(0, 40) : 'crownfall-turn';
    if(!env || !env.VAPID_PRIVATE) return new Response('VAPID_PRIVATE secret is missing', {status:500, headers:CORS});
    const r = await fetch(sub.endpoint, {method:'POST', headers:{Authorization:await vapid(sub.endpoint, env.VAPID_PRIVATE), 'Content-Encoding':'aes128gcm', 'Content-Type':'application/octet-stream', TTL:'3600', Urgency:'high'},
      body:await encrypt(sub, JSON.stringify({title:'Crownfall', body:text, tag}))});
    return new Response(JSON.stringify({status:r.status, gone:r.status === 404 || r.status === 410}), {status:200, headers:{...CORS, 'Content-Type':'application/json'}});
  }
};

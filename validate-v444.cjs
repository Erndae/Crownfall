// v444: "your move" push through a Cloudflare Worker. The game keeps your push address on the match, and after a move (not a card),
// a rematch offer, a join or the end asks the sender to alert your friend. Nothing is sent until the sender's address is set.
// The Worker (cloudflare/crownfall-push.js) keeps its private key as a secret, sends only fixed messages, and only to push services.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),wk=fs.readFileSync(__dirname+'/cloudflare/crownfall-push.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=444&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("await olReq(`${id}/push/${role}`, 'PUT', sub)")&&src.includes("return sub.toJSON();"),'your push address goes on the match');
assert(src.includes("if(/^m\\d+$/.test(x.k) && !x.v.card) olPingMove(O);"),'a move alerts your friend');
for(const k of ["olPing('end'","olPing('rematch'","olPing('join'"])assert(src.includes(k),k);
assert(src.includes("const url = olBase('push'); if(!url || !sub || !sub.endpoint) return;"),'quiet until set up');
assert(sw.includes("self.addEventListener('push'")&&sw.includes("addEventListener('notificationclick'"));
const pub=(src.match(/vapid:'([A-Za-z0-9_-]{80,})'/)||[])[1]; assert(pub&&wk.includes(`const VAPID_PUBLIC = '${pub}';`),'the game and the sender share the public key');
assert(!/const VAPID_PRIVATE\s*=/.test(wk)&&wk.includes('env.VAPID_PRIVATE'),'the private key is a Worker secret, not in the repo');
assert(wk.includes('PUSH_HOSTS.test(u.hostname)')&&wk.includes("const TEXT = {move:"),'fixed messages, push services only');
console.log('PASS: v444 push via Cloudflare: address on the match, alerts on move/rematch/join/end (not cards), quiet until set up, key kept secret, version.');

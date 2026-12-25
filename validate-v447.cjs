// v447: Friends. A name and a permanent friend code; add a friend once by code; challenge them from the app (the challenge waits in
// their app and their phone gets a notification naming you); Accept starts the match and adds the challenger to your friends;
// Not now tells the challenger. The sender names the challenger.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),wk=fs.readFileSync(__dirname+'/cloudflare/crownfall-push.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=447&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("if(ob) ob.onclick = () => olMatches().length === 1 && olOpen() ? olResume() : olHub(); }"),'Play a friend opens the friends hub');
assert(src.includes("await olReq(`/invites/${inv.uid}/${id}`, 'PUT', {from:OL.uid, name:olMe().name || 'A friend', at:{'.sv':'timestamp'}});"),'the challenge waits for them');
assert(src.includes("olPing('invite', sub, id, olMe().name)"),'their phone gets an alert naming you');
assert(src.includes("document.querySelectorAll('.modal').forEach(x => x.remove()); olJoin(id, false, true); };"),'Accept joins');
assert(wk.includes("d.kind === 'invite' ? `${who} challenged you to a Crown Match.`"),'the sender names the challenger');
const r=JSON.parse(E(`JSON.stringify([olCleanName('  Ernesto <b>!!</b> '), olCleanName('x'.repeat(30)).length, olCodeFmt('P3KP2BK'), olEsc('<i>"a"</i>')])`));
assert.deepEqual(r,['Ernesto bb',16,'P3K-P2BK','&lt;i&gt;&quot;a&quot;&lt;/i&gt;']);
console.log('PASS: v447 friends: hub, friend codes, challenge waits + alert naming you, accept joins, names cleaned and escaped, version.');

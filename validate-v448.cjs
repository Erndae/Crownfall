// v448: text your friend code: Share (or Copy) sends one message with the code, steps and a link; Paste in Add a friend picks the
// code out of the whole message; the link adds them (on iPhone Safari it shows the code to paste in the Home Screen app).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=448&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("navigator.share({title:'Crownfall', text:msg})")&&src.includes("q.get('friend')"));
const r=JSON.parse(E(`(()=>{ const msg=olFriendMsg({code:'NJAKMR7'}); return JSON.stringify([olFriendCodeRead(msg), olFriendCodeRead('abc-defg'), olFriendCodeRead('ABCDEFG'), olFriendCodeRead('hello there'), olFriendCodeRead('friend=UEVN59C'), msg.includes('NJA-KMR7') && msg.includes('?friend=NJAKMR7')]); })()`));
assert.deepEqual(r,['NJAKMR7','ABCDEFG','ABCDEFG','','UEVN59C',true]);
console.log('PASS: v448 text your friend code: one message with code + steps + link, Paste reads the code out of it, friend links, version.');

// v428 Ernesto: "In this position the king should be able to attack and knock my piece back so that this game doesn't end in check"
// (his Queen g8, 3 Armor, undefended, checking the enemy King h7; every King bounce square was covered, so it was scored as mate).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=428&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const pos=extra=>JSON.parse(E(`(()=>{ const b=Array(64).fill(null); let id=1; const S=(sq,t,side,sh)=>{ const f=sq.charCodeAt(0)-97, r=8-(+sq[1]); b[r*8+f]={t,side,sh:sh||0,id:id++}; };
 S('a8','R','en',1);S('d8','B','en',1);S('g8','Q','me',3);S('d7','N','en',1);S('e7','P','en');S('h7','K','en');S('b6','P','en',1);S('d6','P','en');S('c5','P','en');S('e5','N','en',1);
 S('e4','N','me',1);S('c2','N','me',1);S('e2','Q','me',1);S('g2','P','me');S('a1','R','me');S('b1','Q','me',1);S('c1','Q','me',1);S('d1','Q','me',1);S('e1','K','me');S('f1','Q','me',1);S('h1','B','me',1);
 ${extra||''}
 B={board:b,crates:[]}; const k=b.findIndex(p=>p&&p.t==='K'&&p.side==='en');
 return JSON.stringify({legal:legalFor(b,k).map(sqName), any:anyLegal(b,'en'), ck:kingCkb(b,k,6), sp:specialMoves('en').filter(m=>m.from===k).map(m=>[sqName(m.to), m.ckb!=null?sqName(m.ckb):null])}); })()`));
const a=pos();
assert.deepEqual(a.legal,['g8'],'the King may strike its Armored checker');assert.equal(a.any,true,'so it is not checkmate');
assert.equal(a.ck,5,'the Queen is knocked back to f8');assert.deepEqual(a.sp,[['g8','f8']],'the enemy AI sees the knockback move');
console.log('PASS: v428 a King knocks back an undefended Armored piece that is checking it (no false checkmate), version.');

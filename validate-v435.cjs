// v435 Ernesto: "Do 1 (enemy aware of the other rules)" + "I feel like the enemy avoids attacking my armored pieces when it may be the best move".
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=435&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('const ARMV = [0, 60, 70, 75, 115, 200, 0];')&&src.includes('matMe += VAL[t] + ((x >> 5) & 3) * ARMV[t];'));
const pick=E(`(()=>{ const b=Array(64).fill(null); let id=1; const S=(sq,t,side,sh)=>{ const f=sq.charCodeAt(0)-97, r=8-(+sq[1]); b[r*8+f]={t,side,sh:sh||0,id:id++}; };
  S('g8','K','en');S('f7','P','en');S('g6','P','en');S('h7','P','en');S('a8','R','en');S('c6','N','en');S('e5','Q','me',2);S('g1','K','me');S('f2','P','me');S('g2','P','me');S('h2','P','me');S('b1','R','me');
  B={board:b,crates:[],enTurns:3}; const r=CFAI.choose(b,{side:'en',rating:1500}); return sqName(r.from)+sqName(r.to); })()`);
assert.equal(pick,'c6e5','the enemy Knight hits your 2-Armor Queen');
assert(src.includes("ug = B.armyGrave && !B.armyGrave.done && B.armyGrave.at - (B.enTurns || 0) <= 1 ? B.armyGrave : null;"),'aware of your Undead return');
console.log('PASS: v435 Armor layers valued by piece (the enemy strikes your Armored Queen/Rooks), Undead-return aware, version.');

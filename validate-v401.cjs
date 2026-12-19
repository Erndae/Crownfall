// v401 Ernesto: bombs. Powder Keg card (replaces Scattered Ranks) and the enemy's Powder Charge (a timed charge).
// Center destroyed (Kings never; Armor takes a hit instead), the 8 squares around thrown aside, both sides. The AI knows.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=401&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert.equal(E("C('shuffler').target"),'square');assert.match(E("C('shuffler').desc"),/bomb/);
for(const n of ['The Powder Keg','The Siege Pot','Greek Fire','Fireburst Rune']) assert(src.includes(`shuffler:'${n}'`),n);
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=pcs=>E(`(()=>{MATCH=null;setPack('medieval');newRun('downtown');RUN.gauntlet=false;RUN.ante=2;RUN.blind=2;B={rv:401,board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:3,crates:[]};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});return 0})()`);
const P=[['e1','K','me'],['d4','Q','me'],['c4','N','me'],['e5','P','me'],['d3','R','me',1],['e8','K','en'],['d5','P','en'],['c5','B','en'],['a7','P','en']];
for(let k=0;k<25;k++){ setup(P);
  const r=JSON.parse(E(`(()=>{const pl=blastPlan(B.board,${sq('d4')},'en');const b=pl.board;return JSON.stringify({kill:pl.kill&&pl.kill.p.t,armor:pl.armor,moves:pl.moves,center:b[${sq('d4')}],rook:b[${sq('d3')}],ring:[${['c5','d5','e5','c4','c3','e3','e4'].map(sq)}].map(i=>b[i]&&b[i].t),chkMe:inCheck(b,'me'),chkEn:inCheck(b,'en'),pawnBack:b.some((q,i)=>q&&q.t==='P'&&(rc(i)[0]===0||rc(i)[0]===7)),kings:b.filter(q=>q&&q.t==='K').length,far:pl.moves.every(([f,t])=>Math.max(Math.abs(rc(t)[0]-rc(${sq('d4')})[0]),Math.abs(rc(t)[1]-rc(${sq('d4')})[1]))>=2)})})()`));
  assert.equal(r.kill,'Q','center destroyed');assert.equal(r.center,null);
  assert.equal(r.rook.t,'R');assert.equal(r.rook.sh,0,'Armored piece in the ring stays, loses a layer');
  assert.equal(r.moves.length,4,'4 unarmored ring pieces thrown (both sides)');assert(r.ring.every(x=>!x),'ring cleared');
  assert(r.far,'thrown at least 2 away');assert(!r.chkMe&&!r.chkEn,'never lands giving check');assert(!r.pawnBack);assert.equal(r.kings,2);
}
// Kings are never destroyed or thrown; Armor at the center takes a hit
setup([['e1','K','me'],['e8','K','en'],['d2','R','me'],['d1','N','en',2]]);E(`(()=>{const pl=blastPlan(B.board,${sq('e1')},'me');window.__pl=pl;return 0})()`);
assert.equal(E(`__pl.board[${sq('e1')}].t`),'K');assert.equal(E('__pl.kill'),null);assert.equal(E(`__pl.board[${sq('d1')}].sh`),1);
// your bomb that would leave your King in check is refused (card kept)
setup([['e1','K','me'],['e2','B','me'],['e8','K','en'],['e7','R','en']]);assert.equal(E(`blastPlan(B.board,${sq('e2')},'me').kill`),null,'a piece shielding its King from check holds');
// the enemy charge: planted, fuse counts down, blows on time, scores Score Damage on your piece
setup(P);E("B.fp={id:'bomb',next:3,uses:0}");E('foePowerTick()');assert.equal(E('B.bombs.length'),1);const at=E('B.bombs[0].at');assert.equal(at,6);
E('B.enTurns=5');E('bombTick()');assert.equal(E('B.bombs.length'),1,'not yet');E('B.enTurns=6');E('bombTick()');assert.equal(E('B.bombs.length'),0,'blown');
// AI: with a charge about to blow, the enemy moves its piece off the center and doesn't step in
setup([['e1','K','me'],['e8','K','en'],['d5','R','en'],['a7','P','en']]);E(`B.bombs=[{sq:${sq('d5')},at:4}]`);
const v=JSON.parse(E(`(()=>{const f=enemyRootBias();return JSON.stringify([f(${sq('d5')},${sq('d8')}),f(${sq('a7')},${sq('a6')})])})()`));assert(v[0]>=400,'flees the charge');assert.equal(v[1],0);
// rules and story
for(const k of ["bomb:  {name:'Powder Charge'","fxs.fuse","CHARGE_LINES","<b>Powder in the Lands</b>","<p><b>Bombs:</b>","k:'charge', name:`Powder Charge","await bombTick();   // v401"]) assert(src.includes(k),k);
for(const k of ['.charge-mark{','.sq.blastzone{','#fxl .bomb-fire{','#fxl .bomb-wave{','.bomb-scorch{','@keyframes bombFire']) assert(css.includes(k),k);
console.log('PASS: v401 bombs: blast rules (center, ring, Armor, Kings, no checks, no back-row Pawns), card refusal, timed enemy charges, AI avoids, rules/story text, visuals; version.');

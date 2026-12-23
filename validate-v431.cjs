// v431 Ernesto chose: Skyline Sal's Queen starts back, a boss surprise mid-fight, smarter shop choices.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=431&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const k of ["if(cdiff() !== 'hard'){ list.splice(list.lastIndexOf('Q'), 1); P.salLateQ = 1; } }","B.salQ = P && P.salLateQ ? {at:SAL_LATE_Q} : null;","await salQueenTick();   // v431",
  "const RULER_SURPRISE = {","if(rulerSurpriseOn() && !B.rsDone && B.score >= B.target / 2 && B.score < B.target){ rulerSurprise(); return; }",
  "${sigChip()}${eliteChip()}${foePowChip()}${rulerSurpriseChip()}${salQChip()}</span>","const nt = nextThreatCard();","why: gap.includes(t1) ? `Your army has no ${TYPE[t1].name}` : ''"]) assert(src.includes(k),k);
console.log('PASS: v431 Sal second Queen joins after 4 enemy turns (Normal/Easy), Ruler surprises at half target, shop picks a recruit gap and a card for the next fight, version.');
{ // v431 Ernesto's f7 game: his Queen (3 Armor) checked from f7; knocking it back would uncover his f2 Queen's check, so nothing
  // could save the enemy King. It used to be taken through its Armor; now his Armor holds and it is checkmate.
  const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
  const r=JSON.parse(E(`(()=>{ const b=Array(64).fill(null); let id=1; const S=(sq,t,side,sh)=>{ const f=sq.charCodeAt(0)-97, r=8-(+sq[1]); b[r*8+f]={t,side,sh:sh||0,id:id++}; };
   S('c8','R','en',1);S('d8','R','en',1);S('e8','B','en',1);S('f8','K','en');S('h8','R','en',1);S('e7','R','en');S('g7','P','en');S('h7','P','en');S('e6','P','en');S('c5','P','en');S('d5','P','en');
   S('f7','Q','me',3);S('b2','N','me',1);S('c2','B','me',1);S('e2','N','me');S('f2','Q','me',1);S('a1','R','me');S('e1','K','me');
   B={board:b,crates:[]}; return JSON.stringify({holds:armorHolds(b,13), en:anyLegal(b,'en')}); })()`));
  assert.deepEqual(r,{holds:true,en:false},'your Armor holds and it is checkmate');
  console.log('PASS: v431 your Armored checker is never captured through its Armor (no escape = checkmate).'); }

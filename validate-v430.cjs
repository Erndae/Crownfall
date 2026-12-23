// v430 Ernesto: "harder last two Lands, Skyline Sal on Normal, a Tough Practice achievement"
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=430&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// late armor
const arm=(land,circ,ante,d)=>JSON.parse(E(`(()=>{ MATCH=null; ACH.cdiff=${d?`'${d}'`:'undefined'}; setPack('${land}'); newRun('${circ}'); RUN.ante=${ante}; RUN.blind=2;
  B={board:Array(64).fill(null)}; const put=(i,t)=>B.board[i]={t,side:'en',id:i}; put(0,'K');put(1,'Q');put(2,'R');put(3,'B');put(4,'N');put(8,'P'); lateArmor();
  return JSON.stringify(B.board.slice(0,9).map(q=>q?q.t+(q.sh||0):'.')); })()`));
assert.deepEqual(arm('fantasy','downtown',2),['K0','Q1','R1','B0','N0','.','.','.','P0']);
assert.deepEqual(arm('throne','downtown',2),['K0','Q1','R1','B1','N1','.','.','.','P0']);
assert.deepEqual(arm('fantasy','ruler',6),['K0','Q2','R1','B1','N1','.','.','.','P0']);
assert.deepEqual(arm('throne','ruler',6,'hard'),['K0','Q2','R1','B1','N1','.','.','.','P0']);
assert.deepEqual(arm('throne','downtown',2,'easy'),['K0','Q0','R0','B0','N0','.','.','.','P0'],'not on Easy');
assert.deepEqual(arm('greek','downtown',2),['K0','Q0','R0','B0','N0','.','.','.','P0'],'not before the last two Lands');
assert(src.includes('lateArmor();   // v430\n  B.startVal'));
// Sal
assert(src.includes("if(cdiff() !== 'hard'){ list.splice(list.lastIndexOf('Q'), 1); P.salLateQ = 1; } }"));   // (v431: the second Queen joins later instead)
// Hardened
assert(src.includes("{id:'sa_hardened', story:true, name:'Hardened', desc:'Win every Practice lesson on Tough.'}"));
assert(src.includes("if(ACH.pracTough && PRACTICE.every(L => ACH.pracTough[L.id])) unlockAch('sa_hardened', false);"));
console.log('PASS: v430 late armor (Shattered Realm Q/R, Fallen Throne Q/R/B/N, Rulers Q2), not on Easy; Sal one Pawn fewer on Normal/Easy; Hardened achievement, version.');

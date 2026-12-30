// v485: daily puzzles with Crownfall's own rules. Saturdays and Sundays are checkmate in 3; Wednesdays and Fridays have
// collapsed holes (no piece can stop on an empty hole) and each hole puzzle only works because of its holes; other days are
// checkmate in 2. While a puzzle is open the engine sees only that puzzle's holes, never a fight's.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=485&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(E('DAILY_HOLES.length')>=40,'hole puzzles: '+E('DAILY_HOLES.length')); assert(E('DAILY_M3.length')>=30,'mate-in-3 puzzles: '+E('DAILY_M3.length'));
assert.deepEqual(JSON.parse(E("JSON.stringify(['2027-01-02','2027-01-03','2027-01-04','2027-01-06','2027-01-08'].map(dailyKind))")),['m3','m3','m2','holes','holes']);
// every hole puzzle: a mate in 2 with the holes, the given first move is the only one, and without the holes there's no mate in 2
const bad=E(`(()=>{ const out=[]; DAILY_HOLES.forEach((x,i)=>{ const P=dailyParse(x), AI=dailyAI(dailyPits(P)), w=AI.mateMoves(P.b,'me',2).map(m=>m.join(','));
  if(!P.pits.length||w.length!==1||w[0]!==P.sol.join(',')||AI.mateMoves(P.b,'me',1).length) out.push('holes '+i);
  if(dailyAI(new Set()).mateMoves(P.b,'me',2).length) out.push('holes not needed '+i);
  if(P.pits.some(q=>P.b[q])) out.push('piece on hole '+i); }); return out.join(' '); })()`);
assert.equal(bad,'',bad);
// mate in 3 (a sample, it's a deep search): each listed first move forces mate in 3, there's no mate in 2, and the attacker has no Armor
const bad3=E(`(()=>{ const out=[]; for(let i=0;i<DAILY_M3.length;i+=Math.ceil(DAILY_M3.length/5)){ const P=dailyParse(DAILY_M3[i]), AI=dailyAI(new Set());
  if(P.mate!==3||AI.mateMoves(P.b,'me',2).length||P.b.some(p=>p&&p.side==='me'&&p.sh)) out.push('m3 '+i);
  for(const [f,t] of P.sols){ const a=AI.makeGame(P.b,f,t).b; if(!AI.legalGame(a,'en').every(([x,y])=>AI.mateMoves(AI.makeGame(a,x,y).b,'me',2).length)) out.push('m3 line '+i); } } return out.join(' '); })()`);
assert.equal(bad3,'',bad3);
// a fight's holes never leak into the puzzle, and the puzzle's never leak out
assert.equal(E(`(()=>{ B={hz:{k:'crumble',gone:[20,21]}}; const P=dailyParse(DAILY_HOLES[0]), AI=dailyAI(dailyPits(P)); AI.legalGame(P.b,'me'); const inside=JSON.stringify([...dailyAI(new Set()).legalGame.length?[]:[]]); return String(cfPits().has(20)) + String(cfPits.puz==null); })()`),'truetrue');
assert(src.includes('if(cfPits.puz) return cfPits.puz;'));
console.log('PASS: v485 weekend mate in 3, hole puzzles where the holes matter, holes kept to the puzzle.');

// v275 (built as v274) (1) The SWAPS and CASH tiles update during a match again (v267 had folded that line into a comment).
// (2) In check with no legal move but a Swap that frees the King: the Swap button turns red, the hint line says so,
//     and tapping one of your pieces explains it, instead of the board just sitting there.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=275&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(/\n  \$\('#sw'\)\.textContent = B\.swaps; \{ const ce = \$\('#cash'\); if\(ce\) ce\.textContent = '\$' \+ RUN\.money; \}/.test(src),'the tiles update again');
assert(!src.includes("// v267 $('#sw')"),'not inside a comment');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=(pcs,swaps)=>E(`(()=>{MATCH=null;setPack('street');newRun('rooftop');B={board:Array(64).fill(null),score:0,target:2790,crates:[],moves:10,movesStart:10,swaps:${swaps}};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:0,id:id++};});return 0})()`);
// the position from the Nov 28 playthrough: Rook g1 checks, the Queen on e2 is pinned by the Queen on e8
const pos=[['a6','R','me'],['c2','Q','me'],['d2','Q','me'],['e2','Q','me'],['f2','P','me'],['b1','N','me'],['c1','B','me'],['e1','K','me'],
 ['b8','K','en'],['d8','B','en'],['e8','Q','en'],['f8','Q','en'],['f5','N','en'],['g1','R','en']];
setup(pos,2);
assert.equal(E('inCheck(B.board,"me")'),true);
assert.equal(E('B.board.some((q,i)=>q&&q.side==="me"&&legalMoves(i).length)'),false,'no move gets out of check');
assert.equal(E('canPlay()'),true,'but a Swap does, so the game waits');
assert.equal(E('swapOnly()'),true,'and says so');
setup(pos,0); assert.equal(E('swapOnly()'),false,'no swaps: it is checkmate (handled as before)');
setup([['e1','K','me'],['e2','Q','me'],['e8','K','en'],['a7','R','en']],2); assert.equal(E('swapOnly()'),false,'not in check: nothing to say');
assert(src.includes("if(!swapMode && !trapMode){ const so = swapOnly(); $('#swapBtn').classList.toggle('red', so);"),'the Swap button turns red');
assert(src.includes("if(p && p.side === 'me' && !swapMode && swapOnly()){ sel = null; sfx.bad(); drawBoard(); showTip(SWAP_ONLY_TIP);"),'tapping a piece explains');
console.log('PASS: v275 SWAPS/CASH tiles update during a match; "Only a Swap can save your King" is shown whenever a Swap is the only way out of check');

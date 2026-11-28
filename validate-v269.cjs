// v269 (1) An Armored enemy piece checking your King is knocked back one square by your attack (one layer breaks),
// when that ends the check; a refused tap says why. (2) The challenge-banner tap-catcher can never linger.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=269&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const sq=s=>{const f=s.charCodeAt(0)-97,r=8-+s[1];return r*8+f;};
const setup=pcs=>E(`(()=>{MATCH=null;setPack('throne');newRun('harbor');B={board:Array(64).fill(null),score:0,target:1000,crates:[${sq('f4')},${sq('c4')}],moves:10,movesStart:10,swaps:0};let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{const f=s.charCodeAt(0)-97,r=8-+s[1];B.board[r*8+f]={t,side,sh:sh||0,id:id++};});return 0})()`);
// Ernesto's position (Nov 28): enemy Queen f5 (Armor 1) checks your King f1 down the f-file; your Queen on g4 touches it
setup([['f1','K','me'],['g4','Q','me'],['e3','Q','me'],['a2','P','me'],['h2','P','me'],['e8','K','en'],['f5','Q','en',1],['e5','P','en'],['a8','R','en'],['h8','R','en']]);
assert.equal(E('inCheck(B.board,"me")'),true,'your King is in check from the Armored Queen');
assert(JSON.parse(E(`JSON.stringify(legalMoves(${sq('g4')}))`)).includes(sq('f5')),'your Queen may now attack the Armored checker');
assert.equal(+E(`ckbSquare(B.board,${sq('g4')},${sq('f5')})`),sq('e6'),'knocked straight away from your Queen, to e6');
// straight-away square taken: nearest open square that ends the check
setup([['f1','K','me'],['g4','Q','me'],['e6','P','en'],['e8','K','en'],['f5','Q','en',2]]);
const alt=+E(`ckbSquare(B.board,${sq('g4')},${sq('f5')})`);assert(alt>=0&&alt!==sq('e6'),'another open square');
assert.equal(E(`(()=>{const nb=B.board.slice();nb[${alt}]={...nb[${sq('f5')}],sh:1};nb[${sq('f5')}]=null;return inCheck(nb,'me')})()`),false,'and it ends the check');
// no square ends the check: still refused, and the tap explains why
setup([['h1','K','me'],['g3','N','me'],['h8','R','en',1],['h7','P','en'],['g7','P','en'],['g8','P','en'],['a8','K','en']]);
assert.equal(E(`ckbSquare(B.board,${sq('g3')},${sq('h8')})`),null);
// a check from a piece WITHOUT Armor, or Armor on a piece not giving check: unchanged
setup([['f1','K','me'],['g4','Q','me'],['e8','K','en'],['c5','B','en',1]]);
assert.equal(E('inCheck(B.board,"me")'),false);assert.equal(E(`ckbSquare(B.board,${sq('g4')},${sq('c5')})`),null,'not checking: a plain bounce');
// the enemy never gets this (the engine plays v255)
assert(src.includes("a.side !== 'me' || v.side !== 'en'"),'your attacks only');
assert(src.includes("return !inCheck(nb, p.side) || (p.side === 'me' && ckbSquare(b, i, t) != null); }"));
assert(src.includes("const ckb = kb == null && inCheck(nb, 'me') ? ckbSquare(B.board, from, asq) : null;"),'the bounce does it');
assert(src.includes("const knock=blocked&&inCheck(B.board,'me')?ckbSquare(B.board,from,to):null;"),'the preview says where it goes');
// refused taps explain
setup([['f1','K','me'],['g4','Q','me'],['b3','R','me'],['e8','K','en'],['f5','Q','en',1]]);
assert(E(`whyNot(${sq('b3')},${sq('b5')})`).includes('Your King is in check'),'a move that ignores the check says so');
setup([['e1','K','me'],['e2','R','me'],['e8','K','en'],['e7','R','en']]);
assert(E(`whyNot(${sq('e2')},${sq('d2')})`).includes('would leave your King in check'),'a pinned piece says so');
assert.equal(E(`whyNot(${sq('e2')},${sq('a5')})`),null,'squares it could never reach stay quiet');
// banner tap-catcher
assert(src.includes("c.addEventListener('pointerdown', close);")&&src.includes("c.addEventListener('click', close);"),'closes on the touch');
assert(src.includes("'#speech,.lachat,.laring,.oppin,.carrive,.reinf,.vict,.coach,.initbar,.toastcatch'"),'leaving the board clears it');
assert(src.includes("if(c && ![...document.querySelectorAll('#bw .chaltoast')].some(t => t.classList.contains('on') || !t._dying)) c.remove(); }"),'an empty one is removed');
assert(src.includes("el.addEventListener('pointerdown', el._gone); tapTimer(el._gone, 3200);"),'an achievement banner closes when tapped');
assert(src.includes("document.querySelectorAll('.achtoast:not(.out)').forEach(x => { if(!x.contains(e.target)) msgDismiss(x); }); return; }"),'and when you tap inside a window');
assert(src.includes("else { const fight = B; tapCue(m); await sleep(350); await new Promise(r =>"),'the Who moves first result waits for your tap');
assert(src.includes("if(!m.isConnected || B !== fight) go();"),'and never waits on a fight you left');
console.log('PASS: v269 Armored checker knocked back (straight away, else nearest square that ends the check; yours only; preview + refused-tap reasons); banner tap-catcher never lingers; achievement banners and the dice result wait for a tap and close on it');

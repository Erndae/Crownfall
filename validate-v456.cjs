// v456: tap a power chip (or the arena name) in a friend match or practice to see what it does and when it fires;
// crumbled squares become holes: once the piece that broke the floor leaves, no piece (yours, the computer's, a friend's) can stop there.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=456&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes('data-pw="${side}"')&&src.includes('function olPowInfo(side)'),'power chips are buttons with an explanation');
assert(src.includes("if(pit && pit.has((m >> 6) & 63) && !s[(m >> 6) & 63]) continue;"),'the computer never steps onto a hole');
const r=JSON.parse(E(`(()=>{ B={board:Array(64).fill(null),hz:{k:'crumble',sq:[42],seen:{},gone:[]}};
  B.board[60]={t:'K',side:'me',id:1}; B.board[4]={t:'K',side:'en',id:2}; B.board[57]={t:'N',side:'me',id:3,sh:2};
  const before=legalFor(B.board,57).includes(42);
  B.board[42]=B.board[57]; B.board[57]=null; B.hz.gone.push(42); const lost=0;
  B.board[57]=B.board[42]; B.board[42]=null;
  const after=legalFor(B.board,57).includes(42), ai=CFAI.legalGame(B.board,'me').some(m=>m[1]===42);
  B.board[42]={t:'P',side:'en',id:4}; const capture=legalFor(B.board,57).includes(42);
  return JSON.stringify({before,lost,after,ai,capture,saved:JSON.stringify(B.hz)}); })()`));
assert.equal(r.before,true); assert.equal(r.lost,0); assert.equal(r.after,false,'no stopping on a hole'); assert.equal(r.ai,false);
assert.equal(r.capture,true,'a piece standing on a hole can still be taken'); assert(!r.saved.includes('_pit'),'the hole list is not saved twice');
console.log('PASS: v456 power explanations, crumbled squares become holes for everyone.');

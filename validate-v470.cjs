// v470: Rally is retired. Campaign enemies no longer get it (old saves with a Rally enemy still play out),
// and Pawn Storm's friend-match power is now Charge: one Pawn rushes 2 squares straight ahead and may take
// an unarmored piece there. It takes the best capture first, never hands over a free Pawn, never lands on the
// last row or gives check, and both phones pick the same Pawn.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=470&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(!/'rally'/.test(src.match(/const LAND_POWERS = \{[^\n]*\};/)[0]),'no Land gives Rally');
assert(src.includes("B.fp = {id:keys(['call', 'shield', 'blink']), next:2, uses:0};"));
assert(!/<b>Rally<\/b>/.test(src)&&!src.includes('march their whole phalanx'),'How to Play and the Land guide no longer promise Rally');
assert.equal(E('OL_BUILDS.storm.pow'),'charge');
const run=(pcs,role='host',side='me')=>{ E(`(()=>{ window.__chg=null; MATCH={online:{role:'${role}',builds:{me:'storm',en:'iron'}}}; const b=Array(64).fill(null); let id=1;
  ${JSON.stringify(pcs)}.forEach(([s,t,side,sh])=>{ const f=s.charCodeAt(0)-97,r=8-+s[1]; b[r*8+f]={t,side,sh:sh||0,id:id++}; });
  B={board:b,log:[],cr:{me:{ks:false,qs:false},en:{ks:false,qs:false}},olPw:{[ '${side}' ]:{id:'charge',n:2,next:3,uses:0},[ '${side}'==='me'?'en':'me' ]:{id:'shield',n:0,next:3,uses:0}}};
  olPowerTick('${side}').then(()=>{ window.__chg={log:(B.log.at(-1)||{}).n||'',board:B.board.map((q,i)=>q?q.side+q.t+'@'+sqName(i):'').filter(Boolean).sort(),uses:B.olPw.me.uses}; }); return 1})()`); };
const get=()=>JSON.parse(E('JSON.stringify(window.__chg)'));
(async()=>{ const wait=()=>new Promise(r=>setTimeout(r,400));
  // a capture beats a longer march; the armored Rook and the King can't be charged
  run([['e1','K','me'],['h8','K','en'],['b2','P','me'],['d4','P','me'],['f3','P','me'],['f5','N','en'],['d6','R','en',1]]); await wait();
  let r=get(); assert.match(r.log,/^Charge: your Pawn takes the Knight on f5/); assert(r.board.includes('meP@f5')&&!r.board.some(x=>x.startsWith('enN')));
  // nothing to take: the most advanced Pawn that stays safe; a Pawn that would just be lost stays home
  run([['e1','K','me'],['h8','K','en'],['b2','P','me'],['d4','P','me'],['e8','N','en']]); await wait();   // d6 is covered by the Knight
  r=get(); assert.match(r.log,/rushes to b4/,'d4-d6 would hang, so b2 charges');
  // never onto the last row, never giving check: it waits
  run([['e1','K','me'],['e8','K','en'],['a6','P','me'],['f6','P','me']]); await wait();
  r=get(); assert.equal(r.uses,0,'a6 would land on the last row and f6-f8... nothing legal, so it waits');
  // both phones agree: the guest sees the board flipped and picks the same Pawn
  const pos=[['e1','K','me'],['h8','K','en'],['a2','P','me'],['h2','P','me'],['c3','P','me'],['f2','P','me']];
  const flip=pcs=>pcs.map(([s,t,side,sh])=>[s[0]+(9-+s[1]),t,side==='me'?'en':'me',sh]);
  run(pos,'guest','me'); await wait(); const a=get().board; run(flip(pos),'host','en'); await wait();
  assert.deepEqual(flip(get().board.map(x=>{const [st,sqr]=x.split('@');return [sqr,st.slice(2),st.slice(0,2)];})).map(([s,t,side])=>side+t+'@'+s).sort(),a,'same Pawn charges on both phones');
  console.log('PASS: v470 Rally retired; Pawn Storm Charges.'); })().catch(e=>{ console.error(e); process.exit(1); });
assert(src.includes("if(!v && pit && pit.has(to)) continue;   // never into a hole"),'a Charge never lands in a crumbled hole');

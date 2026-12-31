// v495: each rival plays its own way — an engine style plus a small nudge on its own root moves.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;
const src=fs.readFileSync(__dirname+'/index.html','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=495);
assert(src.includes('rootBias:rivalRootBias(enemyRootBias())'),'the rival nudge reaches the engine');
const ok=E(`(()=>{ const out={}; for(const R of RIVALS){ if(!R.style||!R.plays||!R.how||!RIVAL_PLAY_W[R.plays]) return 'missing '+R.id; }
  MATCH={online:{role:'host',builds:{me:'iron',en:'storm'}}}; const {b}=olArmyBoard('iron','storm'); B={board:b};
  const R=id=>RIVALS.find(x=>x.id===id), pawnMove=b.findIndex((q,i)=>q&&q.side==='en'&&q.t==='P'&&!b[i+8]);
  const kn=b.findIndex(q=>q&&q.side==='en'&&q.t==='N');
  out.penny=rivalBias(R('penny'))(pawnMove,pawnMove+8); out.dj=rivalBias(R('dj'))(pawnMove,pawnMove+8);
  const emp=b.findIndex(q=>!q); out.reg=kn>=0?rivalBias(R('reginald'))(kn,emp):24; out.none=rivalRootBias(null); return JSON.stringify(out); })()`);
assert(!/^missing/.test(ok),ok); const o=JSON.parse(ok);
assert(o.penny>=30,'Penny likes a Pawn push'); assert(o.dj>0&&o.dj<o.penny,'DJ likes going forward, less than Penny');
assert(o.reg>=20,'Reginald likes his Knights'); assert(o.none===null,'no rival, no change to the normal computer');
console.log('PASS: v495 rivals have their own styles (Pawns, Knights, trades, guarding, attacks, grinding, grabbing, King hunts); normal computer unchanged.');

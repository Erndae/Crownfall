// v441: Crown Meter (Play a friend only): no score win online; points fill the meter; cards land on the same squares on both
// phones; your friend's card comes before their move; at 100 moves each the bigger army wins (even is a draw).
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto',palette:'gold'}),art:()=>'',save:()=>true,palette:()=>({})};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=441&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("function scoreGoalReady(){ return !oldGame() && !olOn() && !!("),'points never win online');
const r=JSON.parse(E(`(()=>{ const out={};
  // the meter: gains count, damage does not drain it
  MATCH={online:{role:'host',builds:{me:'iron',en:'cavalry'}}}; B={board:olArmyBoard('iron','cavalry').b,score:0,olM:{pts:0,cap:300,used:0,last:0},log:[],cr:{me:{},en:{}}};
  B.score=120; olMeterGain(); B.score=60; B.olM.last=B.score; B.score=200; olMeterGain(); out.meter=B.olM.pts;
  // targets agree on both phones
  const a=olArmyBoard('iron','cavalry').b; a[52]=null; a[36]={t:'P',side:'me',id:1}; a[59]=null; a[1]=null;   // lost the Queen; their b-Knight gone
  const mir=bb=>{ const g=Array(64).fill(null); bb.forEach((p,i)=>{ if(p) g[i^56]={...p,side:p.side==='me'?'en':'me'}; }); return g; };
  out.agree={};
  for(const k of Object.keys(OL_CARDS)){ MATCH.online={role:'host',builds:{me:'iron',en:'cavalry'}}; B.board=a.map(p=>p&&{...p}); B.olPw={me:{id:'shield',n:5,next:7,uses:1},en:{id:'blink',n:5,next:7,uses:1}};
    const h=olCardTarget(k,'me'); MATCH.online={role:'guest',builds:{me:'cavalry',en:'iron'}}; B.board=mir(a); B.olPw={me:{id:'blink',n:5,next:7,uses:1},en:{id:'shield',n:5,next:7,uses:1}};
    const g=olCardTarget(k,'en'); const m=x=>x==null?x:Array.isArray(x)?x.map(i=>i^56).sort((p,q)=>p-q):x>=0?x^56:x;
    out.agree[k]=JSON.stringify(h&&{sq:Array.isArray(h.sq)?[...h.sq].sort((p,q)=>p-q):h.sq,t:h.t})===JSON.stringify(g&&{sq:m(g.sq),t:g.t}); }
  MATCH.online={role:'host',builds:{me:'iron',en:'cavalry'}}; B.board=a.map(p=>p&&{...p}); out.recall=olCardTarget('recall','me');
  return JSON.stringify(out); })()`));
assert.equal(r.meter,260,'120 + 140, the drop in between does not drain it');
for(const [k,v] of Object.entries(r.agree)) assert(v,k+': both phones pick the same target');
assert.deepEqual(r.recall,{sq:59,t:'Q'},'Recall brings the Queen home');
// the move limit: bigger army wins, even is a draw
const l=JSON.parse(E(`(()=>{ const out=[]; const me=matchEnd; matchEnd=(w,h)=>out.push([w,h]);
  try{ MATCH={online:{role:'host'}}; B={board:olArmyBoard('iron','iron').b,moveCount:100,olEnMoves:100}; olLimitCheck(); B.board[59]=null; olLimitCheck(); B.moveCount=99; out.push(olLimitCheck()); }finally{ matchEnd=me; }
  return JSON.stringify(out); })()`));
assert.deepEqual(l,[[false,'DRAW'],[false,'LIMIT'],false]);
assert(src.includes("while(mv && mv.card){ await olCardRemote(mv);"),'your friend\'s card comes first');
console.log('PASS: v441 Crown Meter: no score win online, meter fills (damage does not drain), cards agree on both phones, Recall, move limit, version.');

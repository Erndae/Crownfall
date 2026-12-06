// Campaign gear uses the same capture calculation for the preview, AI and live score.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const runtime = require('./test-support/game-runtime.cjs');
runtime.fetch = () => new Promise(() => {});
runtime.CrownfallCharacter = {get:()=>({}), palette:()=>({}), art:()=>''};
const E = runtime.testEval;
E("newCampaign();newRun('downtown');RUN.money=300;save();window.__noRoll=true;startBlind()");
const wear = id => E(`ACH.outfit_worn_cloak=${JSON.stringify(id)}`);
function capture(piece, from, to, armor=0){
  return E(`(()=>{
    B.board=Array(64).fill(null);
    B.board[7]={t:'K',side:'en'};B.board[63]={t:'K',side:'me'};
    if('${piece}'==='K') B.board[63]=null;
    B.board[${from}]={t:'${piece}',side:'me'};
    B.board[${to}]={t:'P',side:'en',sh:${armor}};
    return projectedMoveScore(${from},${to});
  })()`);
}
const cases = [['copperwing','N',42,25,0,2],['ironwatch','R',56,32,0,2]];   /* v338 values; the Regalia now gives a Tactic, not a capture bonus */
for(const [id,piece,from,to,material,brilliance] of cases){
  wear(id);
  const base = capture(piece,from,to);
  assert.equal(E('!!activeCampaignOutfit()'),false);
  E(`ACH['outfit_owned_${id}']=1`);
  const res = capture(piece,from,to);
  assert.equal(res.chips,base.chips+material);
  assert.equal(res.mult,base.mult+brilliance);
  assert.equal(res.total,Math.round(res.chips*res.mult));
  assert.equal(res.steps.filter(s=>s.src==='outfit').length,1);
  assert.equal(capture(piece,from,to,1),null);
  E('RUN.gauntlet=true'); assert.equal(capture(piece,from,to).total,base.total); E('RUN.gauntlet=false');
  E('MATCH={}'); assert.equal(E('!!activeCampaignOutfit()'),false); E('MATCH=null');
  E(`delete ACH['outfit_owned_${id}']`);
}
wear('ironwatch'); E('ACH.outfit_owned_ironwatch=1');
assert(!capture('R',56,40).steps.some(s=>s.src==='outfit'));
assert(!capture('N',42,25).steps.some(s=>s.src==='outfit'));
wear('ash'); assert(!capture('R',56,32).steps.some(s=>s.src==='outfit'));
for(const id of ['dockhand','copperwing','ironwatch','regalia']){
  for(const face of ['front','runner']){
    const name=face+'-'+id+'.webp';
    assert(fs.existsSync(path.join(__dirname,'assets/intro/outfit',name)));
    assert(fs.readFileSync(path.join(__dirname,'sw.js'),'utf8').includes(name));
  }
}
console.log('PASS: owned campaign outfit perks, score preview, armor, rook range, mode isolation and both outfit views.');

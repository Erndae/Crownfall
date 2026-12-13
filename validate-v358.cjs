const assert=require('node:assert/strict');
const c=require('./test-support/game-runtime.cjs');
c.fetch=()=>new Promise(()=>{});
c.CrownfallCharacter={get:()=>({}),palette:()=>({}),art:()=>''};
const E=c.testEval;
const start=()=>E("newCampaign();newRun('downtown');for(const l of BASE_LANDS) ACH[landCrownId(l)]=1;RUN.land='throne';saveAch();save()");
const reload=()=>E("ACH=JSON.parse(localStorage.getItem('gambit-ach'))");
const win=id=>E(`bridgeReward(ACH.campaign_epoch,${id==='street'},${['medieval','street'].includes(id)?'null':JSON.stringify(id)})`);
const solutions={
  vexMaster:[[20,6],[23,13]],
  aldricMaster:[[59,27],[50,43],[27,43]],
  athenaMaster:[[45,5],[11,28],[8,11]],
  morwenMaster:[[63,62],[45,54],[62,54]],
  throneMaster:[[29,12],[12,22],[44,4],[4,7]]
};
start();
assert.equal(E('studyCount()'),0);
assert.equal(E('challengeIds.length'),10);
const drawn=new Set();
for(const [id,path] of Object.entries(solutions)){
  const base=E(`rulerStudies.${id}.base`);
  assert(!E(`studyAvailable('${id}')`));
  assert.throws(()=>win(id));
  drawn.add(win(base).id);
  assert(E(`studyAvailable('${id}')`));
  assert(E(`studyOffers().includes('data-study="${id}"')`));
  E(`globalThis.board358=studyBoard('${id}')`);
  assert(!E("inCheck(board358,'en')"));
  assert.equal(E(`studyTurn('${id}',board358,1,1,1)`),null);
  for(const [i,[a,b]] of path.entries()){
    const turn=E(`globalThis.turn358=studyTurn('${id}',board358,${a},${b},${i+1});board358=turn358.board;turn358`);
    assert.equal(!!turn.won,i===path.length-1,id);
    assert(!turn.over);
  }
  if(['vexMaster','athenaMaster','throneMaster'].includes(id))
    assert(E("inCheck(board358,'en') && !CFAI.legalGame(board358,'en').length"));
  assert(!E('ACH.outfit_owned_grandmaster'));
  drawn.add(win(id).id);
  reload();
  assert.equal(E('studyCount()'),drawn.size);
  const money=E('RUN.money');
  assert.equal(win(base),null);
  assert.equal(win(id),null);
  assert.equal(E('RUN.money'),money+10);
}
assert.equal(drawn.size,10);
assert.equal(E('ACH.mythicSlot'),[...drawn][0]);
assert(E('ACH.outfit_owned_grandmaster'));
assert(E("studyTurn('aldricMaster',studyBoard('aldricMaster'),44,36,1).over"));
assert(E("studyTurn('vexMaster',studyBoard('vexMaster'),23,13,1).over"));
// Prove there is no shorter line against the Crownless King's actual replies.
assert.equal(E(`(function shorter(b,t){
  return CFAI.legalGame(b,'me').some(([a,d])=>{
    const r=studyTurn('throneMaster',b,a,d,t);
    return r.won || (!r.over && t<3 && shorter(r.board,t+1));
  });
})(studyBoard('throneMaster'),1)`),false);
E("ACH.outfit_worn_suit='grandmaster';ACH.outfit_worn_lantern='lantern-amber';wornOutfit();saveAch()");
assert.equal(E("wornOutfit().lantern"),'lantern-none');
for(const front of [true,false]) assert(E(`runnerFigure(wornOutfit(),false,${front}).includes('${front?'front':'runner'}-grandmaster.webp')`));
E("window.__noRoll=true;startBlind();B.board=Array(64).fill(null);B.board[7]={t:'K',side:'en'};B.board[63]={t:'K',side:'me'};B.board[56]={t:'B',side:'me'};B.board[35]={t:'P',side:'en'};B.caps=0");
assert.equal(E('projectedMoveScore(56,35).steps.find(s=>s.src==="outfit").m'),2);
E("B.board[56].t='R';B.board[32]={t:'P',side:'en'}");assert(!E('projectedMoveScore(56,32).steps.some(s=>s.src==="outfit")'));
E('MATCH={}');assert(!E('activeCampaignOutfit()'));assert.equal(E('studyOffers()'),'');
E('MATCH=null;RUN.gauntlet=true');assert(!E('activeCampaignOutfit()'));assert.equal(E('studyOffers()'),'');
E('RUN.gauntlet=false;ACH.ng_next=1');
start();
assert(E('ACH.outfit_owned_grandmaster && ACH.ironBridgeBadge'));
assert.equal(E('studyCount()'),0);
assert.equal(E('ACH.mythicSlot'),undefined);
assert(!E("studyAvailable('aldricMaster')"));
assert.throws(()=>E('bridgeReward(ACH.campaign_epoch-1)'));
// A legacy player may have only a slotted card, or a full collection from Aldric.
E("delete ACH.outfit_owned_grandmaster;ACH.mythicSlot='span';saveAch()");
assert(E("studyAvailable('aldricMaster')"));
assert.equal(win('medieval'),null);
assert.equal(E("ACH.mythicOwned_span"),1);
E("for(const t of MYTHIC_TILES) ACH['mythicOwned_'+t.id]=1;saveAch()");
assert.equal(E('studyCount()'),1);
for(const id of E("challengeIds.filter(id=>id!=='medieval')")){
  assert(!E('ACH.outfit_owned_grandmaster'));
  assert.equal(win(id),null);
}
reload();
assert(E('ACH.outfit_owned_grandmaster'));
assert.equal(E('ACH.mythicSlot'),'span');
console.log('PASS: Master gates, legal solutions, failures, unique draws, replays, outfit scoring, NG+, and legacy collections.');

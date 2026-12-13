// A separate campaign slot awards exactly one saved draw for solving Aldric's rook study.
const assert=require('node:assert/strict');
const c=require('./test-support/game-runtime.cjs');
c.fetch=()=>new Promise(()=>{});
c.CrownfallCharacter={get:()=>({}),palette:()=>({}),art:()=>''};
const E=c.testEval;
E("newCampaign(); newRun('downtown'); save();");
assert.equal(E("bridgeShopButton()"),'');
E("ACH[landCrownId('medieval')]=1; saveAch(); RUN.relics=RELICS.slice(0,5).map(r=>r.id)");
assert(E('bridgeShopButton()').includes('Hold the Bridge'));
assert.equal(E('bridgeTurn(bridgeStartBoard(),56,48,1).over'),true,'the pawn is poisoned');
assert.equal(E('bridgeTurn(bridgeStartBoard(),56,44,1)'),null,'no diagonal rook moves');
const third=E('let first=bridgeTurn(bridgeStartBoard(),57,51,1);let second=bridgeTurn(first.board,56,60,2);bridgeTurn(second.board,60,44,3)');
assert(third.won);
assert.equal(third.board[44].t,'R');
assert.equal(E('MYTHIC_TILES.length'),10);
const draws=new Set();
E("for(const l of BASE_LANDS) ACH[landCrownId(l)]=1;RUN.land='throne';saveAch()");
for(const id of ['medieval','street','greek','fantasy','throne',...E('masters')]){
  const study=['medieval','street'].includes(id) ? null : id;
  draws.add(E(`bridgeReward(ACH.campaign_epoch,${id==='street'},${JSON.stringify(study)}).id`));
  E('ACH=JSON.parse(localStorage.getItem("gambit-ach"))');
  assert.equal(E('RUN.relics.length'),5);
  assert.equal(E('relicRow().match(/data-mythic/g).length'),1);
}
assert.equal(draws.size,10);
assert.equal(E('mythicTile().id'),[...draws][0]);
const checks=[['span',{a:'R',before:0},{a:'R',before:1}],['warrant',{a:'N',fork:2},{a:'N',fork:1}],['bell',{lost:1,check:true},{lost:1,check:false}]];
for(const [id,yes,no] of checks){
 for(const [v,expected] of [[yes,true],[no,false]]) assert.equal(E(`MYTHIC_TILES.find(t=>t.id==='${id}').triggers(${JSON.stringify(v)})`),expected);
}
E("window.__noRoll=true;startBlind();B.board=Array(64).fill(null);B.board[7]={t:'K',side:'en'};B.board[63]={t:'K',side:'me'};B.board[56]={t:'R',side:'me'};B.board[32]={t:'P',side:'en'};B.caps=0;ACH.mythicSlot='span'");
assert.equal(E('projectedMoveScore(56,32).steps.filter(s=>s.src==="mythic").length'),1);
E('MATCH={};');assert(!E('mythicTile()'));assert.equal(E('relicRow().includes("data-mythic")'),false);
E('MATCH=null;RUN.gauntlet=true');assert(!E('mythicTile()'));
E('RUN.gauntlet=false;newCampaign()');assert.equal(E('ACH.mythicSlot'),undefined);
assert.equal(E('ACH.ironBridgeBadge'),1);
console.log('PASS: rook study, ten unique rewards, reload, five regular slots plus one Mythic, scoring and campaign isolation.');

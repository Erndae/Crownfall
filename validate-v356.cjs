const assert=require('node:assert/strict');
const c=require('./test-support/game-runtime.cjs');
c.fetch=()=>new Promise(()=>{});
c.CrownfallCharacter={get:()=>({}),palette:()=>({}),art:()=>''};
const E=c.testEval;
E("newCampaign(); newRun('downtown'); save();");
assert.equal(E('vexShopButton()'),'');
E("ACH[landCrownId('street')]=1;saveAch()");
assert(E('vexShopButton()').includes('Corner the King'));
assert.equal(E("CFAI.legalGame(vexStartBoard(),'en').length"),2);
assert.equal(E(`(function solve(board,turn){
 for(const [from,to] of CFAI.legalGame(board,'me')){
   const next=vexTurn(board,from,to,turn);
   if(next.won || (!next.over && solve(next.board,turn+1))) return true;
 }
 return false;
})(vexStartBoard(),1)`),true);
const money=E('RUN.money');
const first=E('bridgeReward(ACH.campaign_epoch,true).id');
assert.equal(E('mythicTile().id'),first);
assert.equal(E('RUN.money'),money);
E("ACH=JSON.parse(localStorage.getItem('gambit-ach'))");
assert.equal(E('bridgeReward(ACH.campaign_epoch,true)'),null);
assert.equal(E('RUN.money'),money+5);
assert.equal(E('ACH.ironBridgeBadge'),undefined);
E('newCampaign()');
assert.equal(E('ACH.vexCornerWon'),undefined);
console.log('PASS: Vex unlock, two exits, legal mate, first Mythic and saved rematch status, $5 payout, campaign reset.');

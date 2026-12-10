const assert=require('node:assert/strict');
const c=require('./test-support/game-runtime.cjs');
c.fetch=()=>new Promise(()=>{});
c.CrownfallCharacter={get:()=>({}),palette:()=>({}),art:()=>''};
const E=c.testEval;
E("newCampaign(); newRun('downtown'); save();");
E("newCampaign();newRun('downtown');save()");
assert.equal(E('studyOffers()'),'');
for(const [id,solution] of [['greek',[[25,10],[10,0]]],['fantasy',[[28,22]]],['throne',[[25,9],[16,0]]]]){
 E(id==='throne'?"RUN.land='throne'":`ACH[landCrownId('${id}')]=1;saveAch()`);
 assert(E('studyOffers()').includes('data-study="'+id+'"'));
 E(`globalThis.puzzleBoard=studyBoard('${id}')`);
 let result;
 for(const [i,[a,b]] of solution.entries()){
   result=E(`globalThis.result=studyTurn('${id}',puzzleBoard,${a},${b},${i+1});puzzleBoard=result.board;result`);
 }
 assert(result.won,id);
 const money=E('RUN.money');
 assert(E(`bridgeReward(ACH.campaign_epoch,false,'${id}').id`));
 E("ACH=JSON.parse(localStorage.getItem('gambit-ach'))");
 assert.equal(E(`bridgeReward(ACH.campaign_epoch,false,'${id}')`),null);
 assert.equal(E('RUN.money'),money+5);
}
console.log('PASS: all three puzzles, unlocks, first-win draws and saved rematch rewards.');

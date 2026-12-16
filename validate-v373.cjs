const assert = require('node:assert/strict');
const runtime = require('./test-support/game-runtime.cjs');
const E = runtime.testEval;
runtime.CrownfallCharacter = {get:()=>({name:'R'}),art:()=>'',save:()=>true,palette:()=>({})};
runtime.fetch = ()=>new Promise(()=>{});
runtime.Image = function(){this.decode=()=>Promise.resolve();};

E("soundOn=false; musicOn=false; MATCH=null; teamIntro=()=>{}; window.__noRoll=true; setPack('street'); newRun('downtown'); RUN.inShop=true");
assert.equal(E("(bargainHTML().match(/data-bargain=/g)||[]).length"),3);
assert(E("RUN.lives=1; !claimBargain('writ') && !RUN.bargain"));
assert(E("RUN.lives=3; claimBargain('writ') && lives()===2 && !claimBargain('advance')"));
assert.equal(E("loadRun(); RUN.bargain"),"writ");
assert.equal(E("marketScore({capture:true}).c"),40);
assert(E("newRun('harbor'); RUN.inShop=true; const cash=RUN.money; claimBargain('advance') && RUN.money===cash+18"));
assert.equal(E("marketScore({capture:true}).x"),0.8);
assert(E("newRun('downtown'); RUN.inShop=true; claimBargain('wager')"));
assert.equal(E("marketScore({capture:true,check:true}).x"),2);
assert.equal(E("marketScore({capture:true,check:false}).x"),0.75);
assert(E("RUN.circuit='ruler'; !bargainHTML() && !marketScore({capture:true})"));

E("newRun('downtown'); RUN.relics=['cavalry','piggy']; startBlind(); recFight(false)");
assert.equal(E("ACH.tileMastery"),undefined);
for(let i=1;i<=3;i++){
  E("B=null; startBlind(); recFight(true); recFight(true)");
  assert.equal(E("ACH.tileMastery.cavalry.xp"),i);
}
assert(E("B=null; RUN.inShop=true; evolveTile('cavalry','sun') && !evolveTile('cavalry','moon') && evolveTile('piggy','moon')"));
assert(E("loadRun(); ACH=JSON.parse(localStorage.getItem('gambit-ach')); tileProgress('cavalry').includes('Sunforged')"));
E("startBlind(); B.board=Array(64).fill(null); B.board[60]={t:'K',side:'me',id:1}; B.board[4]={t:'K',side:'en',id:2}; B.board[21]={t:'N',side:'me',id:3}; B.board[11]={t:'P',side:'en',id:4}");
assert(E("scoreCapture(21,11).steps.some(s=>s.name?.includes('Sunforged') && s.c===20)"));
E("B.board[4]=null; B.board[1]={t:'K',side:'en',id:2}");
assert(E("scoreCapture(21,11).steps.some(s=>s.name?.includes('Moonbound') && s.m===3)"));
assert(E("RUN.gauntlet=true; !scoreCapture(21,11).steps.some(s=>/Moonbound|Sunforged/.test(s.name))"));
assert(E("RUN.gauntlet=false; newCampaign(); !ACH.tileMastery"));
assert.equal(E("legendFittings([])"),'');
assert.equal(E("new Set(['mate','survived','best'].map(t=>legendFittings([t]))).size"),3);

let openings=0;
for(const diff of ['normal','hard']){
  for(const land of ['greek','fantasy','throne']){
    for(const circuit of ['downtown','rooftop','harbor','midnight']){
      E(`B=null; setPack('${land}'); newRun('${circuit}'); ACH.cdiff='${diff}'`);
      assert(E('veteranOpposition()'));
      for(const stage of [1,2,3]){
        assert(E(`(()=>{RUN.ante=${stage};const b=deploy(RUN.roster);setupEnemyArmy(b);return !inCheck(b,'me') && !inCheck(b,'en') && anyLegal(b,'me') && anyLegal(b,'en')})()`));
        openings++;
      }
    }
  }
}
assert(E("ACH.cdiff='easy'; !veteranOpposition()"));
console.log('PASS: market limits, evolution, actual scoring, save compatibility, legend fittings and '+openings+' legal openings.');

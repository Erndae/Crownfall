// v271 Starting-army budget by difficulty (Easy 22, Normal 20, Hard 15) with Quick picks that spend it; Speedy Rico's
// Blitz gives 2 more moves on Easy and Normal until you beat him once this campaign; the dice result is back to v268.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=271&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'R'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});c.Image=function(){this.decode=()=>Promise.resolve();};E('musicOn=false;soundOn=false');
// budget follows the difficulty being chosen (pending while you draft) and the campaign's difficulty afterwards
for(const [d,b] of [['easy',22],['normal',20],['hard',15]]){
  assert.equal(+E(`(ACH.cdiff_next='${d}',draftBudget())`),b,d+' budget');
  const pre=JSON.parse(E('JSON.stringify(draftPresets().map(p=>[p.id,draftCost(p.c),draftN(p.c)]))'));
  for(const [id,cost,n] of pre){assert(cost<=b&&n>=1&&n<=15,id);if(id!=='pawns')assert.equal(cost,b,id+' spends the whole budget at '+b);}
}
E('ACH.cdiff_next="hard"');assert.deepEqual(JSON.parse(E('JSON.stringify(draftPresets().map(p=>p.c))')),[{R:1,B:1,N:1,P:4},{Q:1,R:1,P:1},{N:2,B:2,P:3},{N:4,P:3},{P:15}],'Hard keeps the original Quick picks');
E('delete ACH.cdiff_next;ACH.cdiff="easy"');assert.equal(+E('draftBudget()'),22,'after the campaign starts, its own difficulty');
E('delete ACH.cdiff');assert.equal(+E('draftBudget()'),20);
assert(E('draftInvalid({R:2,B:1,N:1,P:4})')==='' || E('draftInvalid({R:2,B:1,N:1,P:4})')==null,'20 points is fine on Normal');
assert(String(E('draftInvalid({Q:1,R:1,P:7})')).includes('Over budget: 21 of 20'),'21 is over on Normal');
// Speedy Rico's first Blitz
const rico=(d,beat)=>JSON.parse(E(`(()=>{window.__noRoll=true;MATCH=null;ACH.cdiff=${d?`'${d}'`:'undefined'};ACH.ngplus=0;ACH.edicts=[];${beat?'ACH.rico_beat=1':'delete ACH.rico_beat'};setPack('street');newRun('downtown');RUN.bosses[1]='clock';RUN.ante=2;RUN.blind=2;RUN.introRuleFree=true;RUN.pactKey='x';RUN.fightTarget=null;startBlind();return JSON.stringify({moves:B.moves,target:B.target})})()`));
const n0=rico(null,true),n1=rico(null,false),e0=rico('easy',true),e1=rico('easy',false),h0=rico('hard',true),h1=rico('hard',false);
assert.equal(n1.moves-n0.moves,2,'Normal: +2 moves until beaten');assert.equal(e1.moves-e0.moves,2,'Easy too');assert.equal(h1.moves,h0.moves,'Hard: no help');
assert.equal(n1.target,n0.target,'the target is unchanged');
assert(src.includes("bossRuleName(bossId()) === 'Speedy Rico' && !ACH.rico_beat){ ACH.rico_beat = 1; saveAch(); }"),'beating him once ends the help');
E("ACH.rico_beat=1; newCampaign()");
assert.equal(E("ACH.rico_beat"),undefined,'a new campaign gets it again');
// the dice result closes by itself, as in v268
assert(src.includes("  await sleep(calm ? 1000 : T(850));   // (v271: back to the v268 timing"));
assert(!src.includes("else { const fight = B; tapCue(m); await sleep(350);"));
console.log(`PASS: v271 budgets 22/20/15 with full-budget Quick picks (Hard unchanged); Rico Blitz ${n0.moves}->${n1.moves} moves on Normal until beaten (Hard ${h1.moves}); dice back to v268`);

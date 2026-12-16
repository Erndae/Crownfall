// Preset armies replace v271 point budgets. Preserve the difficulty and Blitz checks.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=271&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'R'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});c.Image=function(){this.decode=()=>Promise.resolve();};E('musicOn=false;soundOn=false');
const presets=E('JSON.stringify(ARMIES.map(a=>draftList(a.counts)))');
for(const d of ['easy','normal','hard']){
  E(`ACH.cdiff_next='${d}'`);
  assert.equal(E('JSON.stringify(ARMIES.map(a=>draftList(a.counts)))'),presets);
}
E('delete ACH.cdiff_next');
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
console.log(`PASS: same preset armies on all difficulties; Rico Blitz ${n0.moves}->${n1.moves} moves on Normal until beaten (Hard ${h1.moves}); dice back to v268`);

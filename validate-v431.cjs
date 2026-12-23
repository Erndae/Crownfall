// v431 Ernesto chose: Skyline Sal's Queen starts back, a boss surprise mid-fight, smarter shop choices.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=431&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
for(const k of ["if(cdiff() !== 'hard'){ list.splice(list.lastIndexOf('Q'), 1); P.salLateQ = 1; } }","B.salQ = P && P.salLateQ ? {at:SAL_LATE_Q} : null;","await salQueenTick();   // v431",
  "const RULER_SURPRISE = {","if(rulerSurpriseOn() && !B.rsDone && B.score >= B.target / 2 && B.score < B.target){ rulerSurprise(); return; }",
  "${sigChip()}${eliteChip()}${foePowChip()}${rulerSurpriseChip()}${salQChip()}</span>","const nt = nextThreatCard();","why: gap.includes(t1) ? `Your army has no ${TYPE[t1].name}` : ''"]) assert(src.includes(k),k);
console.log('PASS: v431 Sal second Queen joins after 4 enemy turns (Normal/Easy), Ruler surprises at half target, shop picks a recruit gap and a card for the next fight, version.');

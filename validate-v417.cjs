// v417 Ernesto "Let's do that next": Iron Kingdom and Olympian Court bring one piece more and play sharper; a fight that
// beats you 3+ times in a row eases (60 rating per further loss, max 180), cleared by a win there.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=417&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert.deepEqual(JSON.parse(E('JSON.stringify([ARMY_SIZE.medieval,ARMY_SIZE.greek,LAND_AI_UP])')),[[[9,10],[10,11],[10,12],[11,12],[12,12]],[[11,11],[11,12],[12,13],[13,14],[13,13]],{medieval:175,greek:150,fantasy:175,throne:250}]);
const r=steps=>+E(`(()=>{MATCH=null;B=null;ACH.cdiff=undefined;ACH.ngplus=0;ACH.edicts=[];localStorage.removeItem('crownfall-wall');setPack('street');newRun('harbor');RUN.ante=3;RUN.blind=2;B={};${steps};return aiRating()})()`);
const base=r(''),lose=n=>Array(n).fill('B.recDone=0;wallNote(false);').join('');
assert.equal(r(lose(2)),base,'two losses: no change');
assert.equal(r(lose(3)),base-60,'third loss in a row: -60');
assert.equal(r(lose(4)),base-120);assert.equal(r(lose(9)),base-180,'at most -180');
assert.equal(r(lose(5)+'wallNote(true);'),base,'a win there clears it');
assert.equal(r(lose(5)+'RUN.ante=2;'),r('RUN.ante=2;'),'another fight is not eased');
assert(src.includes('B.recDone = 1; wallNote(won);'));
assert(src.includes('RUN.roster.filter(Boolean).map(x => parseR(x).t)')&&src.includes("RUN.roster.findIndex(x => x && parseR(x).t === 'P')"),'empty roster slots are skipped');
console.log('PASS: v417 Iron Kingdom/Olympian Court +1 piece and +175/+150 rating; wall ease after 3 straight losses (-60 each, max -180, cleared by a win), version.');

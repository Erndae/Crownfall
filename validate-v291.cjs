// v291 Daily twist: one extra rule per day, the same for everyone on that date; a run keeps the twist it started with.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=291&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'E'}),art:()=>'',save:()=>true,palette:()=>({})};
assert.equal(+E('DT_IDS.length'),7);
// the same date always gives the same twist; across two months every twist shows up
const days=[];for(let i=0;i<60;i++){const d=new Date(2026,10,1+i);days.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`);}
const tw=days.map(d=>E(`twistFor('${d}')`));
assert.deepEqual(tw,days.map(d=>E(`twistFor('${d}')`)),'stable per date');
assert.equal(new Set(tw).size,7,'every twist appears');
let rep=0;for(let i=1;i<tw.length;i++)if(tw[i]===tw[i-1])rep++;assert(rep<=2,'rarely the same two days running ('+rep+')');
// only in the Daily Run
const setup=(daily,id)=>E(`(()=>{MATCH=null;setPack('street');newRun('downtown');RUN.gauntlet=${daily};RUN.daily=${daily?"'2026-11-29'":'null'};RUN.dTwist=${id?`'${id}'`:'undefined'};B={board:Array(64).fill(null),score:0,target:1000,swaps:1,roll:{state:'pending'},log:[]};return 0})()`);
setup(false,'hands');assert.equal(E('dTwist()'),null);
setup(true,'hands');assert.equal(E('dTwist()'),'hands');E('twistApply()');assert.equal(+E('B.swaps'),2,'Spare Hands');
setup(true,'gambit');E('twistApply()');assert.equal(E('B.roll.state+B.roll.first'),'doneme','Opening Gambit');
setup(true,'iron');E("B.board[3]={t:'Q',side:'en'};B.board[4]={t:'K',side:'en'};B.board[9]={t:'R',side:'en'};twistApply()");assert.equal(E("[B.board[3].sh||0,B.board[4].sh||0,B.board[9].sh||0].join()"),'1,0,0','Iron Day: the strongest');
setup(true,'stakes');E("B.target=1000");const d2=+E("scoreDamageFor({t:'R'})");setup(true,'hands');E("B.target=1000");assert.equal(d2,2*+E("scoreDamageFor({t:'R'})"),'High Stakes doubles score damage');
setup(true,'horde');const h=+E('gEnemyN()');setup(true,'hands');assert.equal(h,+E('gEnemyN()')+1,'The Horde');
// a run keeps its twist (set when it starts)
assert(src.includes("RUN.dTwist = twistFor(RUN.daily);   // v291"));
// wired and shown
assert(src.includes("twistApply();   // v291 Daily twist\n  if(RUN.gauntlet && !MATCH) gEntrySnap();"),'before the wave snapshot, so a replayed wave keeps it');
assert(src.includes("if(victim && victim.side === 'en' && twistOn('payday')){ RUN.money = (RUN.money || 0) + 1;"));
assert(src.includes("res.steps.push({src:'twist', name:DAILY_TWISTS[dTwist()].name, x:2});"),'double captures for High Stakes / Knight’s Day');
assert(src.includes('${twistHTML(RUN.dTwist)}')&&src.includes('<p class="dtw-title"><small>Today’s twist</small>')&&src.includes('<small class="mchip dtw">'));
E('RUN=null;B=null');
console.log("PASS: v291 Daily twist (7 twists, stable per date, varies day to day, Daily Run only, kept by the run, shown on the title, start and wave cards)");

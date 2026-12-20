// v281 (1) Campaign Record: fight counters for this campaign (ACH.cstats, cleared by a new campaign) and every campaign
//          (ACH.stats); never the Daily Run or Crown Matches; once per fight; shown from the Journey.
//      (2) The Wheel's weight: from New Game+ cycle 4 to 8 each cycle adds score targets +5% (Blitz +3%) and enemy AI +40;
//          from cycle 5 a Bishop also starts Armored. Cycles 1-3 unchanged.
const assert=require('node:assert/strict'),fs=require('node:fs');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true};
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=281&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
// --- the Wheel's weight
const W=JSON.parse(E('JSON.stringify([0,1,2,3,4,5,8,12].map(n=>[ngWeight(n),ngTargetPct(n),ngTargetPct(n,true),NG_ARMOR_MAX(n)]))'));
assert.deepEqual(W,[[0,0,0,1],[0,20,10,1],[0,40,20,2],[0,60,30,3],[1,65,33,3],[2,70,36,4],[5,85,45,4],[5,85,45,4]]);
const ai=n=>+E(`(()=>{MATCH=null;ACH.cdiff=null;ACH.ngplus=${n};setPack('street');newRun('downtown');RUN.ante=4;return aiRating()})()`);
assert.equal(ai(3),ai(0),'cycles 1-3: AI unchanged');assert.equal(ai(4)-ai(3),40);assert.equal(ai(8)-ai(3),200);assert.equal(ai(12),ai(8),'stops at cycle 8');
assert.equal(+E(`(()=>{ACH.ngplus=8;setPack('throne');newRun('ruler');return aiRating()})()`),+E('AI_PEAK'),'never above the engine maximum (v421: the Fallen Throne may reach AI_PEAK)');
assert.equal(+E(`(()=>{ACH.ngplus=8;setPack('street');newRun('downtown');RUN.gauntlet=true;const r=aiRating();RUN.gauntlet=false;return r})()`),+E('gRating()')||+E(`(()=>{RUN.gauntlet=true;const r=gRating();RUN.gauntlet=false;return r})()`),'Daily Run untouched');
const army="[{t:'Q',side:'en'},{t:'R',side:'en'},{t:'R',side:'en'},{t:'B',side:'en'},{t:'B',side:'en'},{t:'N',side:'en'},{t:'K',side:'en'}]";
const arm=n=>JSON.parse(E(`(()=>{ACH.ngplus=${n};const b=${army};ngArmor(b);return JSON.stringify(b.map(p=>p.sh||0))})()`));
assert.deepEqual(arm(4),[1,1,1,0,0,0,0]);assert.deepEqual(arm(5),[1,1,1,1,0,0,0]);assert.deepEqual(arm(9),[1,1,1,1,0,0,0]);
assert(src.includes("<li>The Wheel’s weight: every enemy plays <b>sharper</b>"),'the New Game+ offer says so');
assert(src.includes("Blitz fights: <b>${Math.min(3, next)} fewer move"),'and no longer promises more than the 3-move cap');
E('ACH.ngplus=0');
// --- Campaign Record
E("MATCH=null;ACH.stats=null;ACH.cstats=null;ACH.cdiff=null;setPack('medieval');newRun('harbor')");
const fight=(won,o={})=>E(`(()=>{B={board:[],score:${o.score||0},recCap:${o.cap||0},mate:${!!o.mate},log:[]};${o.ruler?"RUN.circuit='ruler';RUN.blind=2;RUN.ante=nStages();RUN.bosses=RUN.bosses||[];RUN.bosses[RUN.ante-1]='ruler';":"RUN.circuit='harbor';RUN.blind=0;RUN.ante=1;"}recFight(${won});${o.twice?`recFight(${won});`:''}return 0})()`);
fight(true,{score:812,cap:5,mate:true});fight(true,{score:400,cap:2,twice:true});fight(false,{cap:1});fight(true,{ruler:true,score:1500,cap:7});
let C=JSON.parse(E('JSON.stringify(ACH.cstats)')),A=JSON.parse(E('JSON.stringify(ACH.stats)'));
for(const S of [C,A]){assert.equal(S.w,3);assert.equal(S.l,1);assert.equal(S.w_medieval,3);assert.equal(S.l_medieval,1);assert.equal(S.cap,15);assert.equal(S.mate,1);assert.equal(S.rul,1);assert.equal(S.best,1500);assert.equal(S.bestAt,'medieval');}
// never the Daily Run or a Crown Match
E("RUN.gauntlet=true;B={board:[],score:9999,log:[]};recFight(true);RUN.gauntlet=false;MATCH={};B={board:[],score:9999,log:[]};recFight(true);MATCH=null");
assert.equal(+E('ACH.stats.w'),3);assert.equal(+E('ACH.stats.best'),1500);
// a new campaign clears this campaign's count, keeps every campaign's
assert.equal(E("isCampaignKey('cstats')"),true);assert.equal(E("isCampaignKey('stats')"),false);
E('newCampaign()');assert.equal(E('JSON.stringify(ACH.cstats||null)'),'null');assert.equal(+E('ACH.stats.w'),3);
E('recFinish()');assert.equal(+E('ACH.stats.fin'),1);
// hooked in once each: win, loss, capture, the final crown
assert(src.includes("ptelFlush('win');\n  recFight(true);"));assert(src.includes("ptelFlush('loss'); recFight(false);"));
assert(src.includes("if(victim && victim.side === 'en') B.recCap = (B.recCap || 0) + 1;"));
assert(src.includes("ACH[k] = ACH[k] || Date.now(); recFinish(); saveAch();"));
assert(src.includes('<button class="jrecord" id="jrec">')&&src.includes("m.querySelector('#jrec').onclick = e => { e.stopPropagation(); campaignRecord(); };"));
assert(fs.readFileSync(__dirname+'/gameplay-polish.css','utf8').includes('.record .rec-g{display:grid;grid-template-columns:1fr 1fr'));
console.log("PASS: v281 Campaign Record (this campaign / every campaign, once per fight, no Daily or Matches, from the Journey); the Wheel's weight past cycle 3 (+5% targets, +40 AI, a Bishop Armored from cycle 5)");

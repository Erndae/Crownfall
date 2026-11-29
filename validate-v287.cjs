// v287 (1) Thrall achievements: Let Them Rest (both Thralls put down in one fight), Unbroken (win at New Game+ 5+ with no
//          Thrall rising), Gravekeeper (10 put down); Thralls put down in the Campaign Record; each Ruler has a line when a
//          Thrall rises in their fight (once per fight).
//      (2) Lettering: the Menu, Save code and Daily Run records windows carry the Land's lettering and accent.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8'),css=fs.readFileSync(__dirname+'/gameplay-polish.css','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=287&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Ernesto'}),art:()=>'',save:()=>true,palette:()=>({fill:'#fff'})};
for(const id of ['sa_rest','sa_unbroken','sa_grave'])assert.equal(E(`!!ACHS.find(a=>a.id==='${id}'&&a.story&&a.hidden)`),true,id);
const setup=(ng)=>E(`(()=>{MATCH=null;ACH.ngplus=${ng};delete ACH.sa_rest;delete ACH.sa_unbroken;delete ACH.sa_grave;ACH.stats={since:1};ACH.cstats={since:1};setPack('greek');newRun('harbor');RUN.gauntlet=false;B={board:Array(64).fill(null),score:0,target:5000,log:[],enTurns:0};return 0})()`);
// both put down
setup(5);E('thrallDown()');assert.equal(E('!!ACH.sa_rest'),false);E('thrallDown()');assert.equal(E('!!ACH.sa_rest'),true);
assert.equal(+E('ACH.stats.thr'),2);assert.equal(+E('ACH.cstats.thr'),2);
// ten across campaigns
setup(5);E('ACH.stats.thr=9');E('thrallDown()');assert.equal(E('!!ACH.sa_grave'),true);
// unbroken: a win at 5+ with no Thrall risen; not when one rose; not below cycle 5
setup(5);E('thrallWin()');assert.equal(E('!!ACH.sa_unbroken'),true);
setup(5);E("B.thralls=[{t:'N',file:1,at:2,done:true,sq:1}]");E('thrallWin()');assert.equal(E('!!ACH.sa_unbroken'),false);
setup(4);E('thrallWin()');assert.equal(E('!!ACH.sa_unbroken'),false);
E('ACH.ngplus=0');
// wired
assert(src.includes("if(victim && victim.side === 'en' && victim.thrall) thrallDown();   // v287"));
assert(src.includes("recFight(true);   // v281\n  thrallWin();   // v287"));
assert(src.includes("if(rulerFight() && !B.thrallSaid && RULER_THRALL[land()]){ B.thrallSaid = 1;"));
for(const l of ['street','medieval','greek','fantasy','throne'])assert(E(`RULER_THRALL.${l}.length>10`),l);
assert(src.includes("${ngLevel() >= THRALL_NG || +C.thr ? tile(num(C.thr), 'Thralls put down', '') : ''}")&&src.includes("${+A.thr ? tile(num(A.thr), 'Thralls put down', '') : ''}"));
// lettering
assert.equal((src.match(/m\.classList\.add\('themed'\);   \/\/ v287 lettering/g)||[]).length,3,'Menu, Save code, Records');
assert(src.includes('<small class="wkick">Keep it safe</small><h2>Save code</h2>')&&src.includes('<small class="wkick">Daily Run</small><h2>Records</h2>'));
assert(css.includes('.modal.themed .box > h2{font-family:var(--display,Georgia,serif)')&&css.includes('color:var(--lt-accent,#ffe14d)'));
console.log("PASS: v287 Thrall achievements (Let Them Rest, Unbroken, Gravekeeper), Thralls in the Campaign Record, Rulers' Thrall lines; themed Menu, Save code and Records");

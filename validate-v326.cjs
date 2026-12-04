// v326 Story pacing (from a logged full campaign): the "Land N" card plays only on arrival in a Land (not at every later
// circuit, where it sat on top of the store right before the circuit card, and not on a restart); the Hunger never
// bargains at Stage 1 of a circuit (right on top of the arrival cards) or on the Ruler's Road (before the Ruler's own
// entrance); a "New recruit" card waits until the circuit card and the arrival walk are gone.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8'),sw=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(/const GAME_VERSION = (\d+);/.test(src)&&+RegExp.$1>=326&&sw.includes("'crownfall-v"+RegExp.$1+"'"));
assert(src.includes("newRun(pickC); landChapter(PACK); if(carried) shop(); else blindSelect(); };"),'later circuits: no Land card');
assert(src.includes("newRun(restartC); blindSelect(); };"),'restart: no Land card');
const c=require('./test-support/game-runtime.cjs'),E=c.testEval;c.CrownfallCharacter={get:()=>({name:'Nesto'}),art:()=>'',save:()=>true,palette:()=>({})};c.fetch=()=>new Promise(()=>{});
E("MATCH=null;setPack('medieval');newRun('rooftop');ACH[landCrownId('street')]=Date.now();RUN.pactKey=null;RUN.blind=2");
E('RUN.ante=1');assert.equal(E('hungerDue()'),false,'not at Stage 1');
E('RUN.ante=2');assert.equal(E('hungerDue()'),true,'Stages 2-4 as before');
E("newRun('ruler');RUN.pactKey=null;RUN.blind=2");assert.equal(E('hungerDue()'),false,'not on the Ruler’s Road');
assert(src.includes("document.querySelector('.modal, .recintro, .lachap, .landintro, .vict, .coach, #tip, .carrive, .lwalk')) return setTimeout(laIntroShow, 600);"));
E('RUN=null');
console.log('PASS: v326 story pacing (Land card on arrival only, Hunger not at Stage 1 or before a Ruler, recruit card waits)');
